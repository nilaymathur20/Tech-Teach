// Quick fix for CORS configuration
import fs from 'fs';

const filePath = './src/server.js';
let content = fs.readFileSync(filePath, 'utf8');

// Replace the CORS configuration to allow all localhost ports
const oldCors = `app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:8081',
  credentials: true
}));`;

const newCors = `app.use(cors({
  origin: [
    'http://localhost:8080',
    'http://localhost:8081', 
    'http://localhost:8082',
    'http://localhost:8083',
    'http://localhost:3000',
    'http://localhost:5173'
  ],
  credentials: true
}));`;

content = content.replace(oldCors, newCors);
fs.writeFileSync(filePath, content);
console.log('✅ Fixed CORS configuration to allow multiple ports');
