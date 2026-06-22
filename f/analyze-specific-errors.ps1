# Analyze specific TypeScript error patterns

Write-Host "Analyzing TypeScript errors systematically..." -ForegroundColor Cyan

# Check for common file-level issues
Write-Host "`nChecking for common file issues..." -ForegroundColor Yellow

# Check for files with potential import issues
$problemFiles = @()

# Check components with mixed import styles
$componentFiles = Get-ChildItem -Path "src/components" -Filter "*.tsx" -Recurse | Select-Object -First 10

foreach ($file in $componentFiles) {
    $content = Get-Content $file.FullName -Raw

    # Check for mixed import patterns
    # Using regex to find import statements and check if they are relative or absolute
    $hasRelativeImports = $content -match "from\s+['\""]\.\.?/"
    $hasAbsoluteImports = $content -match "from\s+['\""]@/"

    if ($hasRelativeImports -and $hasAbsoluteImports) {
        # $problemFiles += $file.Name # Variable 'problemFiles' is assigned but never used.
        Write-Host "Mixed imports in: $($file.Name)" -ForegroundColor Red
    }

    # Check for missing exports
    if ($content -notmatch "export\s+(default|\{|\w+)") {
        Write-Host "No export in: $($file.Name)" -ForegroundColor Yellow
    }
}
# The variable 'problemFiles' is assigned but never used. Removing assignment.
# The variable 'hasRelativeImports' is assigned but never used in the final output logic. Keeping for potential future use or debugging.

if ($problemFiles.Count -gt 0) {
    Write-Host "`nFiles with mixed import patterns:" -ForegroundColor Red
    $problemFiles | ForEach-Object { Write-Host "  - $_" -ForegroundColor White }
}

# Try to compile individual files to isolate issues
Write-Host "`nTesting individual file compilation..." -ForegroundColor Yellow

$testFiles = @(
    "src/types/system-settings.ts",
    "src/contexts/AuthContext.tsx",
    "src/components/GeneralSettings.tsx",
    "src/components/DashboardPage.tsx"
)

foreach ($testFile in $testFiles) {
    if (Test-Path $testFile) {
        Write-Host "Testing: $testFile" -ForegroundColor Cyan
        try {
            $result = npx tsc --noEmit --skipLibCheck $testFile 2>&1
            if ($LASTEXITCODE -eq 0) {
                Write-Host "  ✓ Compiles successfully" -ForegroundColor Green
            } else {
                Write-Host "  ✗ Compilation errors:" -ForegroundColor Red
                $result | Select-Object -First 3 | ForEach-Object { Write-Host "    $_" -ForegroundColor White }
            }
        } catch {
            Write-Host "  ✗ Error testing file" -ForegroundColor Red
        }
    }
}