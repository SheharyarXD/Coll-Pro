# Script to diagnose TypeScript errors systematically

Write-Host "Diagnosing TypeScript errors..." -ForegroundColor Yellow

# Try to get TypeScript errors
try {
    Write-Host "Running TypeScript compiler..." -ForegroundColor Cyan
    $output = npx tsc --noEmit 2>&1
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host "TypeScript errors found:" -ForegroundColor Red
        $output | Out-File "typescript-errors-detailed.log" -Encoding UTF8
        Write-Host "Errors saved to typescript-errors-detailed.log" -ForegroundColor Yellow
        
        # Analyze error patterns
        $errorLines = $output -split "`n" | Where-Object { $_ -match "error TS" }
        $errorTypes = @{}
        
        foreach ($line in $errorLines) {
            if ($line -match "error TS(\d+):") {
                $errorCode = $matches[1]
                if ($errorTypes.ContainsKey($errorCode)) {
                    $errorTypes[$errorCode]++
                } else {
                    $errorTypes[$errorCode] = 1
                }
            }
        }
        
        Write-Host "`nError Summary:" -ForegroundColor Cyan
        $errorTypes.GetEnumerator() | Sort-Object Value -Descending | ForEach-Object {
            Write-Host "TS$($_.Key): $($_.Value) occurrences" -ForegroundColor White
        }
        
        # Show first 20 errors for analysis
        Write-Host "`nFirst 20 errors:" -ForegroundColor Cyan
        $errorLines | Select-Object -First 20 | ForEach-Object {
            Write-Host $_ -ForegroundColor Red
        }
    } else {
        Write-Host "No TypeScript errors found!" -ForegroundColor Green
    }
} catch {
    Write-Host "Error running TypeScript compiler: $_" -ForegroundColor Red
}