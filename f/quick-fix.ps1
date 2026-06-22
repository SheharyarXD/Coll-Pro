#!/usr/bin/env pwsh

Write-Host "🔧 Quick Fix Script for Blank localhost:5173" -ForegroundColor Green
Write-Host "=" * 50

# Check current directory
Write-Host "📁 Current directory: $(Get-Location)" -ForegroundColor Yellow

# Check if package.json exists
if (Test-Path "package.json") {
    Write-Host "✅ package.json found" -ForegroundColor Green
} else {
    Write-Host "❌ package.json not found. Make sure you're in the correct directory." -ForegroundColor Red
    exit 1
}

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found. Please install Node.js from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Check if npm is installed
try {
    $npmVersion = npm --version
    Write-Host "✅ npm version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm not found." -ForegroundColor Red
    exit 1
}

# Clean and reinstall dependencies
Write-Host "🧹 Cleaning and reinstalling dependencies..." -ForegroundColor Yellow

if (Test-Path "node_modules") {
    Write-Host "Removing node_modules..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force "node_modules"
}

if (Test-Path "package-lock.json") {
    Write-Host "Removing package-lock.json..." -ForegroundColor Yellow
    Remove-Item -Force "package-lock.json"
}

# Clear npm cache
Write-Host "Clearing npm cache..." -ForegroundColor Yellow
npm cache clean --force

# Install dependencies
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install

# Check if installation was successful
if (Test-Path "node_modules") {
    Write-Host "✅ Dependencies installed successfully" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

# Run diagnostic
Write-Host "🔍 Running diagnostic..." -ForegroundColor Yellow
node diagnostic.js

Write-Host "🚀 Starting development server..." -ForegroundColor Green
Write-Host "📋 The application should be available at: http://localhost:5173" -ForegroundColor Cyan
Write-Host "🔧 If you see a blank page, check the browser console (F12)" -ForegroundColor Cyan
Write-Host "⚠️  Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host "=" * 50

# Start the development server
npm run dev