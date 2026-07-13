export class SecurityManager {
  constructor() {
    this.dangerousPatterns = [
      // File system access
      /require\s*\(\s*['"]fs['"]\s*\)/,
      /import\s+.*\s+from\s+['"]fs['"]/,
      /fs\./,
      /readFile|writeFile|unlink|mkdir|rmdir/,
      
      // Network access
      /require\s*\(\s*['"]http['"]\s*\)/,
      /require\s*\(\s*['"]https['"]\s*\)/,
      /require\s*\(\s*['"]net['"]\s*\)/,
      /fetch\s*\(/,
      /XMLHttpRequest/,
      /WebSocket/,
      
      // Process access
      /process\./,
      /require\s*\(\s*['"]child_process['"]\s*\)/,
      /exec\s*\(/,
      /spawn\s*\(/,
      /fork\s*\(/,
      
      // System commands
      /system\s*\(/,
      /popen\s*\(/,
      /exec\s*\(/,
      /shell_exec\s*\(/,
      
      // Dangerous C/C++ functions
      /system\s*\(/,
      /popen\s*\(/,
      /exec\s*\(/,
      /fork\s*\(/,
      /vfork\s*\(/,
      
      // Java dangerous imports
      /import\s+java\.io\.\*/,
      /import\s+java\.net\.\*/,
      /import\s+java\.nio\.\*/,
      /Runtime\.getRuntime/,
      /ProcessBuilder/,
      
      // Python dangerous imports
      /import\s+os/,
      /import\s+subprocess/,
      /import\s+socket/,
      /import\s+urllib/,
      /import\s+requests/,
      /os\./,
      /subprocess\./,
      
      // PHP dangerous functions
      /system\s*\(/,
      /exec\s*\(/,
      /shell_exec\s*\(/,
      /passthru\s*\(/,
      /popen\s*\(/,
      /proc_open\s*\(/,
      
      // Go dangerous packages
      /import\s+["']os["']/,
      /import\s+["']net["']/,
      /import\s+["']syscall["']/,
      /os\./,
      /syscall\./,
      
      // Rust dangerous crates
      /use\s+std::process/,
      /use\s+std::fs/,
      /use\s+std::net/,
      /Command::/,
      /File::/,
      
      // General dangerous patterns
      /eval\s*\(/,
      /Function\s*\(/,
      /setTimeout\s*\(/,
      /setInterval\s*\(/,
      /require\s*\(/,
      /import\s*\(/,
    ];
    
    this.maxCodeLength = 10000; // 10KB max
    this.maxExecutionTime = 30000; // 30 seconds max
  }

  validateCode(code, language) {
    // Check code length
    if (code.length > this.maxCodeLength) {
      return {
        safe: false,
        violation: `Code too long (${code.length} characters, max ${this.maxCodeLength})`
      };
    }

    // Check for dangerous patterns
    for (const pattern of this.dangerousPatterns) {
      if (pattern.test(code)) {
        return {
          safe: false,
          violation: `Potentially dangerous code detected: ${pattern.source}`
        };
      }
    }

    // Language-specific validations
    const languageValidation = this.validateLanguageSpecific(code, language);
    if (!languageValidation.safe) {
      return languageValidation;
    }

    return { safe: true };
  }

  validateLanguageSpecific(code, language) {
    switch (language) {
      case 'javascript':
      case 'typescript':
        return this.validateJavaScript(code);
      case 'python':
        return this.validatePython(code);
      case 'c':
      case 'cpp':
        return this.validateC(code);
      case 'java':
        return this.validateJava(code);
      case 'php':
        return this.validatePHP(code);
      case 'go':
        return this.validateGo(code);
      case 'rust':
        return this.validateRust(code);
      default:
        return { safe: true };
    }
  }

  validateJavaScript(code) {
    // Check for Node.js specific dangerous APIs
    const nodePatterns = [
      /require\s*\(\s*['"]child_process['"]\s*\)/,
      /require\s*\(\s*['"]fs['"]\s*\)/,
      /require\s*\(\s*['"]http['"]\s*\)/,
      /require\s*\(\s*['"]https['"]\s*\)/,
      /process\.exit/,
      /process\.kill/,
    ];

    for (const pattern of nodePatterns) {
      if (pattern.test(code)) {
        return {
          safe: false,
          violation: `Node.js API not allowed: ${pattern.source}`
        };
      }
    }

    return { safe: true };
  }

  validatePython(code) {
    const dangerousImports = [
      'os', 'sys', 'subprocess', 'socket', 'urllib', 'requests',
      'shutil', 'tempfile', 'pickle', 'marshal', 'exec', 'eval'
    ];

    for (const module of dangerousImports) {
      if (code.includes(`import ${module}`) || code.includes(`from ${module}`)) {
        return {
          safe: false,
          violation: `Dangerous Python module not allowed: ${module}`
        };
      }
    }

    return { safe: true };
  }

  validateC(code) {
    const dangerousIncludes = [
      'unistd.h', 'sys/wait.h', 'sys/socket.h', 'netdb.h',
      'pthread.h', 'signal.h'
    ];

    for (const header of dangerousIncludes) {
      if (code.includes(`#include <${header}>`)) {
        return {
          safe: false,
          violation: `Dangerous C header not allowed: ${header}`
        };
      }
    }

    return { safe: true };
  }

  validateJava(code) {
    const dangerousImports = [
      'java.io', 'java.net', 'java.nio', 'java.lang.Runtime',
      'java.lang.ProcessBuilder', 'java.lang.Process'
    ];

    for (const pkg of dangerousImports) {
      if (code.includes(`import ${pkg}`)) {
        return {
          safe: false,
          violation: `Dangerous Java package not allowed: ${pkg}`
        };
      }
    }

    return { safe: true };
  }

  validatePHP(code) {
    const dangerousFunctions = [
      'system', 'exec', 'shell_exec', 'passthru', 'popen',
      'proc_open', 'file_get_contents', 'file_put_contents',
      'fopen', 'fwrite', 'fread', 'curl_exec'
    ];

    for (const func of dangerousFunctions) {
      if (code.includes(`${func}(`)) {
        return {
          safe: false,
          violation: `Dangerous PHP function not allowed: ${func}`
        };
      }
    }

    return { safe: true };
  }

  validateGo(code) {
    const dangerousPackages = [
      'os', 'net', 'syscall', 'exec', 'runtime'
    ];

    for (const pkg of dangerousPackages) {
      if (code.includes(`import "${pkg}"`) || code.includes(`import '${pkg}'`)) {
        return {
          safe: false,
          violation: `Dangerous Go package not allowed: ${pkg}`
        };
      }
    }

    return { safe: true };
  }

  validateRust(code) {
    const dangerousUses = [
      'std::process', 'std::fs', 'std::net', 'std::thread',
      'std::sync', 'std::os'
    ];

    for (const use of dangerousUses) {
      if (code.includes(`use ${use}`)) {
        return {
          safe: false,
          violation: `Dangerous Rust module not allowed: ${use}`
        };
      }
    }

    return { safe: true };
  }
}
