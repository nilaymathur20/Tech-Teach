#!/bin/bash

# TechTeach Backend Setup Script
echo "🚀 Setting up TechTeach Backend..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    echo "Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    echo "Visit: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Prerequisites check passed"

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p logs temp

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Pull Docker images for faster execution
echo "🐳 Pulling Docker images..."
docker pull node:18-alpine
docker pull python:3.11-alpine
docker pull gcc:11-alpine
docker pull openjdk:17-alpine
docker pull php:8.2-alpine
docker pull golang:1.21-alpine
docker pull rust:1.75-alpine

echo "✅ Setup complete!"
echo ""
echo "🎯 To start the backend:"
echo "   Development: npm run dev"
echo "   Production:  docker-compose up -d"
echo ""
echo "🔗 Backend will be available at: http://localhost:3001"
echo "📊 Health check: curl http://localhost:3001/health"
