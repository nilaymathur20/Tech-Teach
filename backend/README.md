# TechTeach Backend API

A secure, scalable backend API for executing multiple programming languages in isolated Docker containers.

## Features

- **Multi-language Support**: JavaScript, Python, C, C++, Java, TypeScript, PHP, Go, Rust
- **Secure Execution**: Docker-based isolation with resource limits
- **Security**: Comprehensive code validation and dangerous pattern detection
- **Scalable**: Rate limiting and request queuing
- **Monitoring**: Comprehensive logging and health checks

## Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+
- At least 4GB RAM
- 10GB free disk space

### Installation

1. **Install dependencies:**
```bash
cd backend
npm install
```

2. **Start the backend:**
```bash
# Development mode
npm run dev

# Production mode with Docker
docker-compose up -d
```

3. **Verify installation:**
```bash
curl http://localhost:3001/health
```

## API Endpoints

### POST /api/execute
Execute code in a specific programming language.

**Request:**
```json
{
  "code": "console.log('Hello, World!');",
  "language": "javascript",
  "timeout": 10000
}
```

**Response:**
```json
{
  "requestId": "uuid",
  "success": true,
  "output": "Hello, World!",
  "error": null,
  "executionTime": 150,
  "language": "javascript",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### GET /api/languages
Get list of supported programming languages.

**Response:**
```json
{
  "languages": {
    "javascript": {
      "name": "JavaScript",
      "version": "Node.js 18",
      "executable": true,
      "image": "node:18-alpine"
    }
  }
}
```

### GET /health
Health check endpoint.

## Security Features

- **Code Validation**: Detects dangerous patterns and imports
- **Resource Limits**: Memory and CPU quotas per execution
- **Network Isolation**: No network access for executed code
- **Time Limits**: Configurable execution timeouts
- **Rate Limiting**: Prevents abuse with request limits

## Supported Languages

| Language | Version | Status |
|----------|---------|--------|
| JavaScript | Node.js 18 | ✅ |
| Python | 3.11 | ✅ |
| C | GCC 11 | ✅ |
| C++ | GCC 11 | ✅ |
| Java | OpenJDK 17 | ✅ |
| TypeScript | Node.js 18 | ✅ |
| PHP | 8.2 | ✅ |
| Go | 1.21 | ✅ |
| Rust | 1.75 | ✅ |

## Configuration

### Environment Variables

```bash
PORT=3001                    # Server port
FRONTEND_URL=http://localhost:8081  # Frontend URL for CORS
NODE_ENV=production         # Environment mode
```

### Docker Configuration

The backend uses Docker-in-Docker (DinD) to execute code in isolated containers. Each execution:

- Runs in a separate container
- Has limited memory (128-256MB)
- Has limited CPU (50% quota)
- Has no network access
- Is automatically cleaned up

## Monitoring

### Logs
- Application logs: `logs/combined.log`
- Error logs: `logs/error.log`
- Console output with timestamps

### Health Checks
- Container health: Docker container status
- API health: `/health` endpoint
- Resource usage: Memory and CPU monitoring

## Development

### Local Development
```bash
npm run dev
```

### Testing
```bash
npm test
```

### Building
```bash
docker build -t techteach-backend .
```

## Production Deployment

### Docker Compose
```bash
docker-compose up -d
```

### Manual Docker
```bash
docker run -d \
  --name techteach-backend \
  -p 3001:3001 \
  -v /var/run/docker.sock:/var/run/docker.sock \
  techteach-backend
```

## Troubleshooting

### Common Issues

1. **Docker not running**: Ensure Docker daemon is running
2. **Permission denied**: Check Docker socket permissions
3. **Out of memory**: Increase Docker memory limits
4. **Port conflicts**: Change PORT environment variable

### Debug Mode
```bash
DEBUG=* npm run dev
```

## Security Considerations

- All code execution is sandboxed in Docker containers
- No persistent file system access
- No network access for executed code
- Resource limits prevent DoS attacks
- Code validation prevents malicious patterns

## Performance

- **Concurrent Executions**: Up to 10 simultaneous executions
- **Execution Time**: 1-30 seconds per request
- **Memory Usage**: 128-256MB per execution
- **Cleanup**: Automatic container cleanup every minute

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details.
