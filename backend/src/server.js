import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { v4 as uuidv4 } from 'uuid';
import { createLogger, format, transports } from 'winston';
import { CodeExecutor } from './services/CodeExecutor.js';
import { SecurityManager } from './services/SecurityManager.js';
import fetch from 'node-fetch';

const app = express();
const PORT = process.env.PORT || 3001;

// Logger setup
const logger = createLogger({
  level: 'info',
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.json()
  ),
  transports: [
    new transports.File({ filename: 'logs/error.log', level: 'error' }),
    new transports.File({ filename: 'logs/combined.log' }),
    new transports.Console({
      format: format.combine(
        format.colorize(),
        format.simple()
      )
    })
  ]
});

// Security middleware
app.use(helmet());
app.use(cors({
  origin: [
    'http://localhost:8080',
    'http://localhost:8081', 
    'http://localhost:8082',
    'http://localhost:8083',
    'http://localhost:3000',
    'http://localhost:5173'
  ],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/execute', limiter);
app.use('/api/explain', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Initialize services
const codeExecutor = new CodeExecutor();
const securityManager = new SecurityManager();

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Code execution endpoint
app.post('/api/execute', async (req, res) => {
  const requestId = uuidv4();
  const startTime = Date.now();
  
  try {
    const { code, language, timeout = 10000 } = req.body;
    
    // Validate input
    if (!code || !language) {
      return res.status(400).json({
        error: 'Missing required fields: code and language',
        requestId
      });
    }

    // Security checks
    const securityResult = securityManager.validateCode(code, language);
    if (!securityResult.safe) {
      logger.warn(`Security violation detected`, {
        requestId,
        violation: securityResult.violation,
        language,
        codeLength: code.length
      });
      
      return res.status(400).json({
        error: 'Code contains potentially unsafe content',
        details: securityResult.violation,
        requestId
      });
    }

    logger.info(`Code execution request`, {
      requestId,
      language,
      codeLength: code.length,
      timeout
    });

    // Execute code
    const result = await codeExecutor.execute(code, language, timeout);
    const executionTime = Date.now() - startTime;

    logger.info(`Code execution completed`, {
      requestId,
      language,
      executionTime,
      success: result.success,
      outputLength: result.output?.length || 0
    });

    res.json({
      requestId,
      success: result.success,
      output: result.output,
      error: result.error,
      executionTime,
      language,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    const executionTime = Date.now() - startTime;
    
    logger.error(`Code execution failed`, {
      requestId,
      error: error.message,
      stack: error.stack,
      executionTime
    });

    res.status(500).json({
      requestId,
      success: false,
      error: 'Internal server error during code execution',
      executionTime,
      timestamp: new Date().toISOString()
    });
  }
});

// Explain error endpoint powered by Google Gemini
app.post('/api/explain', async (req, res) => {
  const requestId = uuidv4();
  const { code, language, error } = req.body || {};
  if (!code || !language || !error) {
    return res.status(400).json({ requestId, error: 'Missing required fields: code, language, error' });
  }

  try {
    const apiKey = process.env.GOOGLE_GENAI_API_KEY || 'AIzaSyBFLzu-ULhrY5oM11y5ftd0mmva6j3-zxc';
    const models = [
      'gemini-1.5-flash-latest',
      'gemini-1.5-flash',
      'gemini-1.5-pro-latest',
      'gemini-1.5-pro'
    ];
    const prompt = `You are a precise coding tutor. Analyze the following ${language} code and the error message. Explain the root cause in simple terms and propose a minimal fix with a short corrected snippet.\n\nCODE:\n\n${code}\n\nERROR:\n\n${error}`;

    let lastError = null;
    for (const model of models) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      if (resp.ok) {
        const data = await resp.json();
        const explanation = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No explanation available.';
        return res.json({ requestId, explanation, model });
      } else {
        lastError = await resp.text();
      }
    }

    return res.status(500).json({ requestId, error: 'Gemini API request failed', details: lastError });
  } catch (e) {
    return res.status(500).json({ requestId, error: 'Failed to get explanation', details: e.message });
  }
});

// Get supported languages
app.get('/api/languages', (req, res) => {
  res.json({
    languages: codeExecutor.getSupportedLanguages(),
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Unhandled error', {
    error: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method
  });

  res.status(500).json({
    error: 'Internal server error',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    timestamp: new Date().toISOString()
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  codeExecutor.cleanup();
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  codeExecutor.cleanup();
  process.exit(0);
});

app.listen(PORT, () => {
  logger.info(`TechTeach Backend API running on port ${PORT}`);
  console.log(`🚀 Backend server running at http://localhost:${PORT}`);
});

export default app;
