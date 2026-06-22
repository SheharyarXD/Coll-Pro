#!/usr/bin/env pwsh

Write-Host "🚀 Coll Pro Unified System Setup" -ForegroundColor Green
Write-Host "=================================" -ForegroundColor Green

# Set error action
$ErrorActionPreference = "Continue"

function Write-Status {
    param([string]$Message, [string]$Color = "White")
    Write-Host "• $Message" -ForegroundColor $Color
}

function Write-Header {
    param([string]$Message)
    Write-Host ""
    Write-Host "=== $Message ===" -ForegroundColor Cyan
}

Write-Header "System Cleanup"
Write-Status "Removing old builds and dependencies..." "Yellow"

# Clean previous installations
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue
    Write-Status "✅ Removed node_modules" "Green"
}
if (Test-Path "package-lock.json") {
    Remove-Item -Force "package-lock.json" -ErrorAction SilentlyContinue
    Write-Status "✅ Removed package-lock.json" "Green"
}
if (Test-Path "dist") {
    Remove-Item -Recurse -Force "dist" -ErrorAction SilentlyContinue
    Write-Status "✅ Removed dist folder" "Green"
}

Write-Header "Dependency Installation"
Write-Status "Installing all dependencies..." "Yellow"
npm install --force
if ($LASTEXITCODE -ne 0) {
    Write-Status "❌ Dependency installation failed!" "Red"
    Write-Status "Trying with --legacy-peer-deps..." "Yellow"
    npm install --legacy-peer-deps
}

Write-Header "System Validation"
Write-Status "Checking essential files..." "Yellow"

$essential_files = @(
    "src/main.tsx",
    "src/App.tsx",
    "src/index.css",
    "src/components/Layout.tsx",
    "src/components/ErrorBoundary.tsx",
    "src/components/LoadingSpinner.tsx",
    "src/contexts/AuthContext.tsx",
    "src/contexts/LanguageContext.tsx",
    "src/components/ui/toaster.tsx",
    "src/components/ui/use-toast.ts",
    "vite.config.ts",
    "tsconfig.json",
    "tailwind.config.js"
)

$missing_files = @()
$found_files = 0

foreach ($file in $essential_files) {
    if (Test-Path $file) {
        Write-Status "✅ $file" "Green"
        $found_files++
    } else {
        Write-Status "❌ $file" "Red"
        $missing_files += $file
    }
}

Write-Status "Found $found_files/$($essential_files.Count) essential files" "Cyan"

Write-Header "Build Test"
Write-Status "Testing TypeScript compilation..." "Yellow"
npx tsc --noEmit
if ($LASTEXITCODE -eq 0) {
    Write-Status "✅ TypeScript compilation successful" "Green"
} else {
    Write-Status "⚠️  TypeScript warnings detected, but continuing..." "Yellow"
}

Write-Header "Development Server"
Write-Status "Starting unified Coll Pro system..." "Yellow"
Write-Status "The application will be available at:" "Cyan"
Write-Status "  🌐 http://localhost:5173" "White"
Write-Status "" "White"
Write-Status "Features available in the unified system:" "Cyan"
Write-Status "  📊 Dashboard and Analytics" "White"
Write-Status "  👥 User and Team Management" "White"
Write-Status "  🔍 Debtor Search and Management" "White"
Write-Status "  📱 SMS and Communication Tools" "White"
Write-Status "  📞 Dialer and Call Management" "White"
Write-Status "  ⚙️  System Settings and Configuration" "White"
Write-Status "  📋 Reports and Data Export" "White"
Write-Status "  🔐 Authentication and Access Control" "White"
Write-Status "" "White"
Write-Status "Press Ctrl+C to stop the server" "Yellow"
Write-Status "=================================" "Green"

# Start the unified development server
npm run dev