#!/bin/bash

echo "🐳 Pulling Docker images for TechTeach backend..."

# Pull all required images
echo "📦 Pulling language runtime images..."

docker pull node:18-alpine
docker pull python:3.11-alpine
docker pull gcc:latest
docker pull openjdk:17-alpine
docker pull php:8.2-alpine
docker pull golang:1.21-alpine
docker pull rust:1.75-alpine

echo "✅ All Docker images pulled successfully!"
echo ""
echo "🎯 Your backend is now ready for multi-language code execution!"
echo "📊 Supported languages: JavaScript, Python, C, C++, Java, TypeScript, PHP, Go, Rust"
echo ""
echo "🚀 To start the backend: npm run dev"
