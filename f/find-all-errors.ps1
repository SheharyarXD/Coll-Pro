# Script to find all TypeScript errors in the project

Write-Host "Scanning for all TypeScript errors..." -ForegroundColor Yellow

# First check if we can install dependencies
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies first..." -ForegroundColor Cyan
    try {
        npm install --silent 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "Dependencies installed successfully" -ForegroundColor Green
        }
    } catch {
        Write-Host "Could not install dependencies, proceeding with static analysis" -ForegroundColor Yellow
    }
}

# Run TypeScript compiler to get errors
Write-Host "Running TypeScript type check..." -ForegroundColor Cyan
$tscErrors = npx tsc --noEmit --pretty false 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "No TypeScript errors found!" -ForegroundColor Green
} else {
    Write-Host "TypeScript errors found:" -ForegroundColor Red
    Write-Host $tscErrors
    
    # Save errors to file for analysis
    $tscErrors | Out-File "typescript-errors.log" -Encoding UTF8
    Write-Host "Errors saved to typescript-errors.log" -ForegroundColor Yellow
}

# Also try ESLint if available
try {
    $eslintErrors = npx eslint src --ext .ts,.tsx --format compact 2>&1
    if ($eslintErrors -and $eslintErrors.Length -gt 0) {
        Write-Host "ESLint warnings/errors:" -ForegroundColor Yellow
        Write-Host $eslintErrors
    }
} catch {
    Write-Host "ESLint not available" -ForegroundColor Gray
}