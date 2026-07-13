import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn, spawnSync } from 'child_process';
import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { GoogleGenerativeAI } from '@google/generative-ai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(cors());

const PORT = process.env.PORT || 3001;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const normalizeModel = (m) => (m && m.startsWith('models/') ? m.slice('models/'.length) : m);
const GEMINI_MODEL = normalizeModel(process.env.GEMINI_MODEL) || 'gemini-1.5-flash-latest';
const genAI = GEMINI_API_KEY ? new GoogleGenerativeAI(GEMINI_API_KEY) : null;
const model = genAI ? genAI.getGenerativeModel({ model: GEMINI_MODEL }) : null;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function generateWithRetry(prompt, attempts = 3) {
  if (!model) throw new Error('Gemini not configured');
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try {
      const r = await model.generateContent(prompt);
      return r.response.text();
    } catch (e) {
      lastErr = e;
      const msg = String(e?.message || e);
      if (msg.includes('503') || msg.includes('overloaded') || msg.includes('429')) {
        await sleep(500 * (i + 1));
        continue;
      }
      break;
    }
  }
  throw lastErr || new Error('Generation failed');
}
// Simple paywall middleware: require header x-api-access: pro (or env BYPASS_PAYWALL=true)
function requirePro(req, res, next) {
  if (process.env.BYPASS_PAYWALL === 'true') return next();
  const tier = (req.headers['x-api-access'] || '').toString().toLowerCase();
  const freeToken = (req.headers['x-free-token'] || '').toString().toLowerCase() === 'true';
  if (tier === 'pro' || freeToken) return next();
  return res.status(402).json({ error: 'Payment Required: upgrade to Pro to use this feature.' });
}

app.get('/api/health', (_req, res) => {
  return res.json({ ok: true, geminiConfigured: Boolean(GEMINI_API_KEY), model: GEMINI_MODEL });
});

// List available models for this API key (straight REST call for transparency)
app.get('/api/models', async (_req, res) => {
  try {
    if (!GEMINI_API_KEY) return res.json({ error: 'Gemini API key not configured' });
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(GEMINI_API_KEY)}`);
    const data = await r.json();
    return res.json(data);
  } catch (e) {
    return res.json({ error: String(e) });
  }
});

function runProcess(cmd, args, input, timeoutMs) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args);
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const t = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs || 10000);

    child.stdout.on('data', (d) => (stdout += d.toString()));
    child.stderr.on('data', (d) => (stderr += d.toString()));
    child.on('error', (e) => {
      clearTimeout(t);
      resolve({ success: false, stdout, stderr: String(e), timedOut });
    });
    child.on('close', (code) => {
      clearTimeout(t);
      resolve({ success: code === 0, stdout, stderr, code, timedOut });
    });
    if (input) {
      child.stdin.write(input);
    }
    child.stdin.end();
  });
}

app.post('/api/execute', async (req, res) => {
  const { code, language, timeout } = req.body || {};
  if (typeof code !== 'string' || !language) {
    return res.json({ success: false, error: 'Missing code or language' });
  }

  let result;
  try {
    switch (language) {
      case 'python': {
        // Optional built-in strict checks (no external tools)
        if (process.env.PY_STRICT === 'true') {
          // 1) Disallow ANY semicolons as statement separators
          if (/;/m.test(code)) {
            return res.json({ success: false, error: 'Strict Python: semicolons are not allowed.' });
          }
          // 2) Disallow a space before opening parenthesis in calls: foo ( ... )
          //    This is a simple heuristic; it is not a full parser
          if (/\b[A-Za-z_][A-Za-z0-9_]*\s+\(/.test(code)) {
            return res.json({ success: false, error: "Strict Python: remove spaces before '(' in function calls (e.g., use print("+"\"hi\""+"))." });
          }
        }
        // Optional linting with Ruff if available and enabled
        if (process.env.PY_LINT === 'ruff' || process.env.PY_LINT === 'warn') {
          try {
            const dir = mkdtempSync(join(tmpdir(), 'py-'));
            const file = join(dir, 'main.py');
            writeFileSync(file, code);
            const lint = spawnSync('ruff', ['--no-cache', file], { encoding: 'utf8' });
            if (lint.status !== 0) {
              const lintMsg = lint.stdout || lint.stderr || 'Lint error';
              if (process.env.PY_LINT === 'ruff') {
                return res.json({ success: false, error: lintMsg });
              } else {
                // warn mode: prepend lint to output but still execute
                result = { success: true, stdout: '', stderr: `Ruff warnings:\n${lintMsg}\n` };
              }
            }
          } catch (e) {
            // ignore lint errors (ruff not installed)
          }
        }
        // Execute via temp file to get accurate tracebacks
        const dir = mkdtempSync(join(tmpdir(), 'py-'));
        const file = join(dir, 'main.py');
        writeFileSync(file, code);
        result = await runProcess('python3', [file], null, timeout || 8000);
        break;
      }
      case 'c': {
        // Write, compile with gcc, then execute
        result = await runProcess(
          'bash',
          ['-lc',
            'cat <<\'EOF\' > /tmp/main.c\n' + code + '\nEOF\n' +
            'gcc -O2 -std=c11 /tmp/main.c -o /tmp/main.out 2>/tmp/compile_err && /tmp/main.out || { cat /tmp/compile_err; exit 1; }'
          ],
          null,
          timeout || 10000
        );
        break;
      }
      case 'cpp': {
        // Write, compile with g++, then execute
        result = await runProcess(
          'bash',
          ['-lc',
            'cat <<\'EOF\' > /tmp/main.cpp\n' + code + '\nEOF\n' +
            'g++ -O2 -std=c++17 /tmp/main.cpp -o /tmp/main_cpp.out 2>/tmp/compile_err && /tmp/main_cpp.out || { cat /tmp/compile_err; exit 1; }'
          ],
          null,
          timeout || 12000
        );
        break;
      }
      case 'go': {
        result = await runProcess('bash', ['-lc', 'cat <<\'EOF\' > /tmp/main.go\n' + code + '\nEOF\ngo run /tmp/main.go'], null, timeout || 8000);
        break;
      }
      case 'javascript': {
        result = await runProcess('node', ['-e', code], null, timeout || 5000);
        break;
      }
      case 'java': {
        // Expect a class named Main as in the sample. Compile with javac then run.
        result = await runProcess(
          'bash',
          ['-lc',
            'cat <<\'EOF\' > /tmp/Main.java\n' + code + '\nEOF\n' +
            'javac /tmp/Main.java 2>/tmp/compile_err && java -cp /tmp Main || { cat /tmp/compile_err; exit 1; }'
          ],
          null,
          timeout || 12000
        );
        break;
      }
      case 'typescript': {
        result = await runProcess('node', ['-e', code], null, timeout || 5000);
        break;
      }
      default: {
        return res.json({ success: false, error: `Language ${language} not supported in backend` });
      }
    }
  } catch (e) {
    return res.json({ success: false, error: String(e) });
  }

  return res.json({
    success: result.success,
    output: result.stdout,
    stderr: result.stderr,
  });
});

// Stubs for explain/fix - to be wired to Gemini later
app.post('/api/explain', requirePro, async (req, res) => {
  try {
    if (!model) return res.json({ error: 'Gemini API key not configured' });
    const { code, language, error } = req.body || {};
    const prompt = `Explain this ${language} error briefly and suggest a minimal fix.\n\nCode:\n${code}\n\nError:\n${error || '(none)'}\n`;
    const text = await generateWithRetry(prompt, 3);
    return res.json({ explanation: text });
  } catch (e) {
    return res.json({ error: String(e) });
  }
});

app.post('/api/fix', requirePro, async (req, res) => {
  try {
    if (!model) return res.json({ error: 'Gemini API key not configured' });
    const { code, language, error } = req.body || {};
    const prompt = `Return ONLY the corrected ${language} code (no markdown). Then on a new line start with 'EXPLANATION:' and give one brief reason.\n\nOriginal code:\n${code}\n\nError:\n${error || '(none)'}\n`;
    const text = await generateWithRetry(prompt, 3) || '';
    const [fixedCode, ...rest] = text.split('\nEXPLANATION:');
    return res.json({ fixedCode: fixedCode.trim(), explanation: rest.join('EXPLANATION:').trim() });
  } catch (e) {
    return res.json({ error: String(e) });
  }
});

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});


