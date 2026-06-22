#!/usr/bin/env pwsh

Write-Host "🔧 Final Fix and Installation Script" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Green

# Set error action
$ErrorActionPreference = "Continue"

# Function to log messages
function Write-Status {
    param([string]$Message, [string]$Color = "White")
    Write-Host "• $Message" -ForegroundColor $Color
}

# Clean installation
Write-Status "🧹 Cleaning previous installation..." "Yellow"
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue
}
if (Test-Path "package-lock.json") {
    Remove-Item -Force "package-lock.json" -ErrorAction SilentlyContinue
}

# Install dependencies
Write-Status "📦 Installing dependencies..." "Yellow"
npm install --force
if ($LASTEXITCODE -ne 0) {
    Write-Status "❌ Installation failed!" "Red"
    exit 1
}

# Check if all files exist
Write-Status "📁 Checking essential files..." "Yellow"
$essential_files = @(
    "src/main.tsx",
    "src/App.tsx",
    "src/components/Layout.tsx",
    "src/components/ErrorBoundary.tsx",
    "src/components/LoadingSpinner.tsx",
    "src/contexts/LanguageContext.tsx",
    "src/lib/utils.ts",
    "src/lib/api.ts",
    "src/types/user.ts",
    "src/types/api.ts",
    "src/types/common.ts",
    "src/constants/index.ts"
)

$missing_files = @()
foreach ($file in $essential_files) {
    if (Test-Path $file) {
        Write-Status "✅ $file" "Green"
    } else {
        Write-Status "❌ $file" "Red"
        $missing_files += $file
    }
}

if ($missing_files.Count -gt 0) {
    Write-Status "⚠️  Missing files detected: $($missing_files.Count)" "Yellow"
    Write-Status "Continuing with build anyway..." "Yellow"
}

# Try to build
Write-Status "🏗️  Attempting to build..." "Yellow"
npm run build
if ($LASTEXITCODE -eq 0) {
    Write-Status "✅ Build successful!" "Green"
    
    # Start development server
    Write-Status "🚀 Starting development server..." "Yellow"
    Write-Status "Open your browser to: http://localhost:5173" "Cyan"
    Write-Status "Press Ctrl+C to stop the server" "Cyan"
    
    npm run dev
} else {
    Write-Status "⚠️  Build failed, but starting dev server anyway..." "Yellow"
    Write-Status "Development server may still work..." "Yellow"
    Write-Status "Open your browser to: http://localhost:5173" "Cyan"
    Write-Status "Press Ctrl+C to stop the server" "Cyan"
    
    npm run dev
}

Write-Status "🎉 Setup complete!" "Green"