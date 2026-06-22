# Comprehensive error fixing script for React TypeScript project

Write-Host "Starting comprehensive error fixing..." -ForegroundColor Green

# Check Node.js and npm
try {
    $nodeVersion = node --version 2>$null
    Write-Host "Node.js version: $nodeVersion" -ForegroundColor Yellow
} catch {
    Write-Host "Node.js is not installed!" -ForegroundColor Red
    exit 1
}

try {
    $npmVersion = npm --version 2>$null
    Write-Host "npm version: $npmVersion" -ForegroundColor Yellow
} catch {
    Write-Host "npm is not installed!" -ForegroundColor Red
    exit 1
}

# Install dependencies if needed
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install --silent
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
    Write-Host "Dependencies installed successfully!" -ForegroundColor Green
} else {
    Write-Host "Dependencies already installed" -ForegroundColor Green
}

# Check TypeScript compilation
Write-Host "Running TypeScript type check..." -ForegroundColor Yellow
$tscOutput = npx tsc --noEmit 2>&1
$tscExitCode = $LASTEXITCODE

if ($tscExitCode -eq 0) {
    Write-Host "TypeScript check passed!" -ForegroundColor Green
} else {
    Write-Host "TypeScript errors found:" -ForegroundColor Red
    Write-Host $tscOutput -ForegroundColor Red
}

# Try building the project
Write-Host "Testing project build..." -ForegroundColor Yellow
$buildOutput = npm run build 2>&1
$buildExitCode = $LASTEXITCODE

if ($buildExitCode -eq 0) {
    Write-Host "Build successful!" -ForegroundColor Green
} else {
    Write-Host "Build errors found:" -ForegroundColor Red
    Write-Host $buildOutput -ForegroundColor Red
}

# Summary
Write-Host "`n=== SUMMARY ===" -ForegroundColor Cyan
if ($tscExitCode -eq 0) {
    Write-Host "✓ TypeScript compilation: PASSED" -ForegroundColor Green
} else {
    Write-Host "✗ TypeScript compilation: FAILED" -ForegroundColor Red
}

if ($buildExitCode -eq 0) {
    Write-Host "✓ Project build: PASSED" -ForegroundColor Green
} else {
    Write-Host "✗ Project build: FAILED" -ForegroundColor Red
}

if ($tscExitCode -eq 0 -and $buildExitCode -eq 0) {
    Write-Host "`nAll checks passed! The project should work correctly." -ForegroundColor Green
    Write-Host "You can now run 'npm run dev' to start the development server." -ForegroundColor Yellow
} else {
    Write-Host "`nSome issues were found. Please check the errors above." -ForegroundColor Red
}

Write-Host "`nError fixing process completed." -ForegroundColor Cyan