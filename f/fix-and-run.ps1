#!/usr/bin/env pwsh

Write-Host "🚀 Starting Coll Pro Application Fix and Run Script" -ForegroundColor Green
Write-Host "=" * 50

# Check if Node.js is installed
Write-Host "📦 Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    exit 1
}

# Check if npm is installed
Write-Host "📦 Checking npm installation..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "✅ npm version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm is not installed. Please install npm first." -ForegroundColor Red
    exit 1
}

# Clean node_modules and package-lock.json if they exist
Write-Host "🧹 Cleaning previous installations..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules"
    Write-Host "✅ Removed node_modules" -ForegroundColor Green
}
if (Test-Path "package-lock.json") {
    Remove-Item -Force "package-lock.json"
    Write-Host "✅ Removed package-lock.json" -ForegroundColor Green
}

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
try {
    npm install
    Write-Host "✅ Dependencies installed successfully" -ForegroundColor Green
} catch {
    Write-Host "❌ Failed to install dependencies. Please check the error above." -ForegroundColor Red
    exit 1
}

# Check if installation was successful
if (Test-Path "node_modules") {
    Write-Host "✅ node_modules directory created" -ForegroundColor Green
} else {
    Write-Host "❌ node_modules directory not found. Installation may have failed." -ForegroundColor Red
    exit 1
}

Write-Host "🎉 Setup complete! Starting development server..." -ForegroundColor Green
Write-Host "=" * 50
Write-Host "📋 Application will be available at: http://localhost:5173" -ForegroundColor Cyan
Write-Host "🔧 To stop the server, press Ctrl+C" -ForegroundColor Cyan
Write-Host "=" * 50

# Start the development server
try {
    npm run dev
} catch {
    Write-Host "❌ Failed to start development server. Please check the error above." -ForegroundColor Red
    exit 1
}