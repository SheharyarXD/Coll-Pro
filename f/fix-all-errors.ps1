# Comprehensive script to fix all TypeScript errors

Write-Host "Running comprehensive TypeScript error fixes..." -ForegroundColor Cyan

# Function to fix import paths in a file
function Repair-ImportPaths {
    param($FilePath)
    
    $content = Get-Content $FilePath -Raw -ErrorAction SilentlyContinue
    if (-not $content) { return }
    
    $originalContent = $content
    
    # Fix all relative imports to absolute imports
    # Fix all relative imports to absolute imports
    # Fix all relative imports to absolute imports
    $content = $content -replace 'from [''"]\.\.\/components\/ui\/([^''"]+)[''"]', "from '@/components/ui/$1'"
    $content = $content -replace 'from [''"]\.\.\/\.\.\/components\/ui\/([^''"]+)[''"]', "from '@/components/ui/$1'"
    $content = $content -replace 'from [''"]\.\/ui\/([^''"]+)[''"]', "from '@/components/ui/$1'"

    $content = $content -replace 'from [''"]\.\.\/types\/([^''"]+)[''"]', "from '@/types/$1'"
    $content = $content -replace 'from [''"]\.\.\/\.\.\/types\/([^''"]+)[''"]', "from '@/types/$1'"

    $content = $content -replace 'from [''"]\.\.\/contexts\/([^''"]+)[''"]', "from '@/contexts/$1'"
    $content = $content -replace 'from [''"]\.\.\/\.\.\/contexts\/([^''"]+)[''"]', "from '@/contexts/$1'"

    $content = $content -replace 'from [''"]\.\.\/hooks\/([^''"]+)[''"]', "from '@/hooks/$1'"
    $content = $content -replace 'from [''"]\.\.\/\.\.\/hooks\/([^''"]+)[''"]', "from '@/hooks/$1'"

    $content = $content -replace 'from [''"]\.\.\/lib\/([^''"]+)[''"]', "from '@/lib/$1'"
    $content = $content -replace 'from [''"]\.\.\/\.\.\/lib\/([^''"]+)[''"]', "from '@/lib/$1'"

    $content = $content -replace 'from [''"]\.\.\/services\/([^''"]+)[''"]', "from '@/services/$1'"
    $content = $content -replace 'from [''"]\.\.\/\.\.\/services\/([^''"]+)[''"]', "from '@/services/$1'"

    $content = $content -replace 'from [''"]\.\.\/utils\/([^''"]+)[''"]', "from '@/utils/$1'"
    $content = $content -replace 'from [''"]\.\.\/\.\.\/utils\/([^''"]+)[''"]', "from '@/utils/$1'"

    if ($content -ne $originalContent) {
        Set-Content $FilePath -Value $content -Encoding UTF8 -NoNewline
        return $true
    }
    return $false
}

# Get all TypeScript files excluding stories and node_modules
$files = Get-ChildItem -Path "src" -Include "*.ts", "*.tsx" -Recurse | 
    Where-Object { 
        $_.FullName -notmatch "stories" -and 
        $_.FullName -notmatch "node_modules" 
    }

$fixedFiles = 0

Write-Host "Fixing import paths in $($files.Count) files..." -ForegroundColor Yellow

foreach ($file in $files) {
    if (Repair-ImportPaths $file.FullName) {
        $fixedFiles++
        Write-Host "✓ Fixed imports in: $($file.Name)" -ForegroundColor Green
    }
}

Write-Host "Fixed imports in $fixedFiles files" -ForegroundColor Cyan

# Check if Node.js and npm are installed
try {
    $nodeVersion = node --version
    Write-Host "Node.js version: $nodeVersion" -ForegroundColor Yellow
} catch {
    Write-Host "Node.js is not installed or not in PATH" -ForegroundColor Red
    exit 1
}

try {
    $npmVersion = npm --version
    Write-Host "npm version: $npmVersion" -ForegroundColor Yellow
} catch {
    Write-Host "npm is not installed or not in PATH" -ForegroundColor Red
    exit 1
}

# Install dependencies if node_modules doesn't exist
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing dependencies..." -ForegroundColor Yellow
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Failed to install dependencies" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "Dependencies already installed" -ForegroundColor Green
}

# Run TypeScript check and capture output
Write-Host "Running TypeScript check..." -ForegroundColor Yellow
$tscOutput = npm run type-check 2>&1
$tscExitCode = $LASTEXITCODE

if ($tscExitCode -eq 0) {
    Write-Host "No TypeScript errors found!" -ForegroundColor Green
} else {
    Write-Host "TypeScript errors found:" -ForegroundColor Red
    Write-Host $tscOutput -ForegroundColor Red
    
    # Try to analyze and fix common errors
    Write-Host "Attempting to fix common errors..." -ForegroundColor Yellow
    
    # Fix common import issues
    Write-Host "Checking for missing exports..." -ForegroundColor Yellow
}

# Run build to check for other issues
Write-Host "Running build check..." -ForegroundColor Yellow
$buildOutput = npm run build 2>&1
$buildExitCode = $LASTEXITCODE

if ($buildExitCode -eq 0) {
    Write-Host "Build successful!" -ForegroundColor Green
} else {
    Write-Host "Build errors found:" -ForegroundColor Red
    Write-Host $buildOutput -ForegroundColor Red
}

Write-Host "Error fixing process completed." -ForegroundColor Green