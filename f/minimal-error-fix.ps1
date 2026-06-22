# Minimal, surgical fixes to reduce errors without adding new ones

Write-Host "Applying minimal, targeted TypeScript fixes..." -ForegroundColor Green

# First, let's run tsc to capture the actual errors
Write-Host "Capturing current TypeScript errors..." -ForegroundColor Yellow

try {
    $errors = npx tsc --noEmit --pretty false 2>&1
    if ($LASTEXITCODE -ne 0) {
        # Save all errors to file for analysis
        $errors | Out-File "current-errors.log" -Encoding UTF8
        
        # Analyze error patterns
        Write-Host "Analyzing error patterns..." -ForegroundColor Cyan
        
        # Count different error types
        $importErrors = ($errors | Select-String "Cannot find module" | Measure-Object).Count
        $typeErrors = ($errors | Select-String "Type.*is not assignable" | Measure-Object).Count
        $exportErrors = ($errors | Select-String "has no exported member" | Measure-Object).Count
        $duplicateErrors = ($errors | Select-String "Duplicate identifier" | Measure-Object).Count
        
        Write-Host "Error Summary:" -ForegroundColor White
        Write-Host "  Import/Module errors: $importErrors" -ForegroundColor $(if($importErrors -gt 0){'Red'}else{'Green'})
        Write-Host "  Type assignment errors: $typeErrors" -ForegroundColor $(if($typeErrors -gt 0){'Red'}else{'Green'})
        Write-Host "  Export/Member errors: $exportErrors" -ForegroundColor $(if($exportErrors -gt 0){'Red'}else{'Green'})
        Write-Host "  Duplicate identifier errors: $duplicateErrors" -ForegroundColor $(if($duplicateErrors -gt 0){'Red'}else{'Green'})
        
        # Show first 10 errors for manual analysis
        Write-Host "`nFirst 10 errors:" -ForegroundColor Yellow
        $errorLines = $errors -split "`n" | Where-Object { $_ -match "error TS" } | Select-Object -First 10
        $errorLines | ForEach-Object { Write-Host $_ -ForegroundColor Red }
        
        Write-Host "`nFull error log saved to: current-errors.log" -ForegroundColor Cyan
    } else {
        Write-Host "No TypeScript errors found!" -ForegroundColor Green
    }
} catch {
    Write-Host "Error running TypeScript compiler: $_" -ForegroundColor Red
}