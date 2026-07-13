import Docker from 'dockerode';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class CodeExecutor {
  constructor() {
    this.docker = new Docker();
    this.tempDir = path.join(__dirname, '../../temp');
    this.cleanupInterval = setInterval(() => this.cleanup(), 60000); // Cleanup every minute
    this.ensureTempDir();
  }

  async ensureTempDir() {
    try {
      await fs.access(this.tempDir);
    } catch {
      await fs.mkdir(this.tempDir, { recursive: true });
    }
  }

  getSupportedLanguages() {
    return {
      javascript: {
        name: 'JavaScript',
        version: 'Node.js 18',
        executable: true,
        image: 'node:18-alpine'
      },
      python: {
        name: 'Python',
        version: 'Python 3.11',
        executable: true,
        image: 'python:3.11-alpine'
      },
      c: {
        name: 'C',
        version: 'GCC 11',
        executable: true,
        image: 'gcc:latest'
      },
      cpp: {
        name: 'C++',
        version: 'GCC 11',
        executable: true,
        image: 'gcc:latest'
      },
      java: {
        name: 'Java',
        version: 'OpenJDK 17',
        executable: true,
        image: 'openjdk:17-alpine'
      },
      typescript: {
        name: 'TypeScript',
        version: 'Node.js 18 + TypeScript',
        executable: true,
        image: 'node:18-alpine'
      },
      php: {
        name: 'PHP',
        version: 'PHP 8.2',
        executable: true,
        image: 'php:8.2-alpine'
      },
      go: {
        name: 'Go',
        version: 'Go 1.21',
        executable: true,
        image: 'golang:1.21-alpine'
      },
      rust: {
        name: 'Rust',
        version: 'Rust 1.75',
        executable: true,
        image: 'rust:1.75-alpine'
      },
      html: {
        name: 'HTML',
        version: 'Browser Preview',
        executable: true,
        image: 'node:18-alpine'
      },
      css: {
        name: 'CSS',
        version: 'Browser Preview',
        executable: false,
        image: null
      }
    };
  }

  async execute(code, language, timeout = 10000) {
    const executionId = uuidv4();
    const startTime = Date.now();

    try {
      const languageConfig = this.getSupportedLanguages()[language];
      if (!languageConfig) {
        throw new Error(`Unsupported language: ${language}`);
      }

      // Check if Docker is available
      try {
        await this.docker.ping();
      } catch (dockerError) {
        return {
          success: false,
          output: '',
          error: `Docker is not available. Please ensure Docker is running and accessible.`,
          executionTime: Date.now() - startTime
        };
      }

      // Create temporary file
      const fileName = this.getFileName(language, executionId);
      const filePath = path.join(this.tempDir, fileName);
      await fs.writeFile(filePath, code, 'utf8');

      // Execute based on language
      let result;
      switch (language) {
        case 'javascript':
          result = await this.executeJavaScript(filePath, timeout);
          break;
        case 'python':
          result = await this.executePython(filePath, timeout);
          break;
        case 'c':
          result = await this.executeC(filePath, timeout);
          break;
        case 'cpp':
          result = await this.executeCpp(filePath, timeout);
          break;
        case 'java':
          result = await this.executeJava(filePath, timeout);
          break;
        case 'typescript':
          result = await this.executeTypeScript(filePath, timeout);
          break;
        case 'php':
          result = await this.executePHP(filePath, timeout);
          break;
        case 'go':
          result = await this.executeGo(filePath, timeout);
          break;
        case 'rust':
          result = await this.executeRust(filePath, timeout);
          break;
        case 'html':
          result = await this.executeHTML(filePath, timeout);
          break;
        case 'css':
          result = { output: 'CSS is a styling language and cannot be executed directly. Use it with HTML for web development.', error: '' };
          break;
        default:
          throw new Error(`Execution not implemented for ${language}`);
      }

      // Cleanup
      await this.cleanupFile(filePath);

      return {
        success: true,
        output: result.output,
        error: result.error,
        executionTime: Date.now() - startTime
      };

    } catch (error) {
      // Cleanup file if it exists
      try {
        const fileName = this.getFileName(language, executionId);
        const filePath = path.join(this.tempDir, fileName);
        await this.cleanupFile(filePath);
      } catch (cleanupError) {
        // Ignore cleanup errors
      }

      return {
        success: false,
        output: '',
        error: error.message,
        executionTime: Date.now() - startTime
      };
    }
  }

  getFileName(language, executionId) {
    const extensions = {
      javascript: 'js',
      python: 'py',
      c: 'c',
      cpp: 'cpp',
      java: 'java',
      typescript: 'ts',
      php: 'php',
      go: 'go',
      rust: 'rs',
      html: 'html'
    };
    return `${executionId}.${extensions[language]}`;
  }

  async executeJavaScript(filePath, timeout) {
    const container = await this.docker.createContainer({
      Image: 'node:18-alpine',
      Cmd: ['node', '/app/code.js'],
      WorkingDir: '/app',
      HostConfig: {
        Binds: [`${filePath}:/app/code.js:ro`],
        Memory: 128 * 1024 * 1024, // 128MB
        CpuQuota: 50000, // 50% CPU
        NetworkMode: 'none'
      }
    });

    return await this.runContainer(container, timeout);
  }

  async executePython(filePath, timeout) {
    const container = await this.docker.createContainer({
      Image: 'python:3.11-alpine',
      Cmd: ['python', '/app/code.py'],
      WorkingDir: '/app',
      HostConfig: {
        Binds: [`${filePath}:/app/code.py:ro`],
        Memory: 128 * 1024 * 1024,
        CpuQuota: 50000,
        NetworkMode: 'none'
      }
    });

    return await this.runContainer(container, timeout);
  }

  async executeC(filePath, timeout) {
    try {
      // Check if image exists, if not provide helpful message
      const images = await this.docker.listImages();
      const gccImage = images.find(img => img.RepoTags && img.RepoTags.includes('gcc:latest'));
      
      if (!gccImage) {
        return {
          output: '',
          error: `Docker image 'gcc:latest' not found. Please run: docker pull gcc:latest\n\nOr use the setup script: ./scripts/setup.sh`
        };
      }

      const container = await this.docker.createContainer({
        Image: 'gcc:latest',
        Cmd: ['sh', '-c', 'gcc -o /app/code /app/code.c && /app/code'],
        WorkingDir: '/app',
        HostConfig: {
          Binds: [`${filePath}:/app/code.c:ro`],
          Memory: 128 * 1024 * 1024,
          CpuQuota: 50000,
          NetworkMode: 'none'
        }
      });

      return await this.runContainer(container, timeout);
    } catch (error) {
      return {
        output: '',
        error: `Failed to execute C code: ${error.message}\n\nPlease ensure Docker is running and the gcc:latest image is available.`
      };
    }
  }

  async executeCpp(filePath, timeout) {
    const container = await this.docker.createContainer({
      Image: 'gcc:latest',
      Cmd: ['sh', '-c', 'g++ -o /app/code /app/code.cpp && /app/code'],
      WorkingDir: '/app',
      HostConfig: {
        Binds: [`${filePath}:/app/code.cpp:ro`],
        Memory: 128 * 1024 * 1024,
        CpuQuota: 50000,
        NetworkMode: 'none'
      }
    });

    return await this.runContainer(container, timeout);
  }

  async executeJava(filePath, timeout) {
    const container = await this.docker.createContainer({
      Image: 'openjdk:17-alpine',
      Cmd: ['sh', '-c', 'javac /app/code.java && java -cp /app Main'],
      WorkingDir: '/app',
      HostConfig: {
        Binds: [`${filePath}:/app/code.java:ro`],
        Memory: 256 * 1024 * 1024, // Java needs more memory
        CpuQuota: 50000,
        NetworkMode: 'none'
      }
    });

    return await this.runContainer(container, timeout);
  }

  async executeTypeScript(filePath, timeout) {
    const container = await this.docker.createContainer({
      Image: 'node:18-alpine',
      Cmd: ['sh', '-c', 'npm install -g typescript && tsc /app/code.ts && node /app/code.js'],
      WorkingDir: '/app',
      HostConfig: {
        Binds: [`${filePath}:/app/code.ts:ro`],
        Memory: 128 * 1024 * 1024,
        CpuQuota: 50000,
        NetworkMode: 'none'
      }
    });

    return await this.runContainer(container, timeout);
  }

  async executePHP(filePath, timeout) {
    const container = await this.docker.createContainer({
      Image: 'php:8.2-alpine',
      Cmd: ['php', '/app/code.php'],
      WorkingDir: '/app',
      HostConfig: {
        Binds: [`${filePath}:/app/code.php:ro`],
        Memory: 128 * 1024 * 1024,
        CpuQuota: 50000,
        NetworkMode: 'none'
      }
    });

    return await this.runContainer(container, timeout);
  }

  async executeGo(filePath, timeout) {
    const container = await this.docker.createContainer({
      Image: 'golang:1.21-alpine',
      Cmd: ['sh', '-c', 'go run /app/code.go'],
      WorkingDir: '/app',
      HostConfig: {
        Binds: [`${filePath}:/app/code.go:ro`],
        Memory: 128 * 1024 * 1024,
        CpuQuota: 50000,
        NetworkMode: 'none'
      }
    });

    return await this.runContainer(container, timeout);
  }

  async executeRust(filePath, timeout) {
    const container = await this.docker.createContainer({
      Image: 'rust:1.75-alpine',
      Cmd: ['sh', '-c', 'rustc /app/code.rs -o /app/code && /app/code'],
      WorkingDir: '/app',
      HostConfig: {
        Binds: [`${filePath}:/app/code.rs:ro`],
        Memory: 256 * 1024 * 1024, // Rust compilation needs more memory
        CpuQuota: 50000,
        NetworkMode: 'none'
      }
    });

    return await this.runContainer(container, timeout);
  }

  async executeHTML(filePath, timeout) {
    // For HTML, we'll just return the content with a note about browser execution
    try {
      const content = await fs.readFile(filePath, 'utf8');
      return {
        output: `HTML Content Preview:\n\n${content}\n\nNote: For full HTML rendering, open this in a web browser.`,
        error: ''
      };
    } catch (error) {
      return {
        output: '',
        error: `Failed to read HTML file: ${error.message}`
      };
    }
  }

  async runContainer(container, timeout) {
    let output = '';
    let error = '';

    try {
      await container.start();
      
      const stream = await container.logs({
        stdout: true,
        stderr: true,
        follow: true,
        timestamps: false
      });

      // Set up timeout
      const timeoutId = setTimeout(async () => {
        try {
          await container.kill();
        } catch (e) {
          // Container might already be stopped
        }
      }, timeout);

      // Collect output
      stream.on('data', (chunk) => {
        output += chunk.toString();
      });

      // Wait for container to finish
      const result = await container.wait();
      
      clearTimeout(timeoutId);

      if (result.StatusCode !== 0) {
        error = `Process exited with code ${result.StatusCode}`;
      }

      return { output: output.trim(), error };

    } catch (err) {
      error = err.message;
      return { output: '', error };
    } finally {
      try {
        await container.remove({ force: true });
      } catch (e) {
        // Container might already be removed
      }
    }
  }

  async cleanupFile(filePath) {
    try {
      await fs.unlink(filePath);
    } catch (e) {
      // File might already be deleted
    }
  }

  async cleanup() {
    try {
      // Clean up old temporary files
      const files = await fs.readdir(this.tempDir);
      const now = Date.now();
      
      for (const file of files) {
        const filePath = path.join(this.tempDir, file);
        const stats = await fs.stat(filePath);
        
        // Delete files older than 1 hour
        if (now - stats.mtime.getTime() > 3600000) {
          await fs.unlink(filePath);
        }
      }
    } catch (e) {
      // Ignore cleanup errors
    }
  }

  cleanup() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
  }
}
