# Script to identify the next batch of errors to fix

Write-Host "Identifying remaining TypeScript errors for targeted fixes..." -ForegroundColor Green

# Create a focused error analysis
try {
    Write-Host "Running TypeScript compiler to identify specific errors..." -ForegroundColor Yellow
    $errors = npx tsc --noEmit --pretty false 2>&1
    
    if ($LASTEXITCODE -ne 0) {
        # Save errors and analyze patterns
        $errors | Out-File "remaining-errors.log" -Encoding UTF8
        
        # Extract and categorize errors
        $errorLines = $errors -split "`n" | Where-Object { $_ -match "error TS" }
        
        # Count specific error types
        $cannotFindModule = ($errorLines | Select-String "Cannot find module" | Measure-Object).Count
        $noExportedMember = ($errorLines | Select-String "has no exported member" | Measure-Object).Count
        $propertyNotExist = ($errorLines | Select-String "Property.*does not exist" | Measure-Object).Count
        $typeNotAssignable = ($errorLines | Select-String "Type.*is not assignable" | Measure-Object).Count
        $duplicateIdentifier = ($errorLines | Select-String "Duplicate identifier" | Measure-Object).Count
        $implicitAny = ($errorLines | Select-String "implicitly has an 'any' type" | Measure-Object).Count
        
        Write-Host "`n=== ERROR ANALYSIS ===" -ForegroundColor Cyan
        Write-Host "Total Errors: $($errorLines.Count)" -ForegroundColor White
        Write-Host "Cannot find module: $cannotFindModule" -ForegroundColor $(if($cannotFindModule -gt 0){'Red'}else{'Green'})
        Write-Host "No exported member: $noExportedMember" -ForegroundColor $(if($noExportedMember -gt 0){'Red'}else{'Green'})
        Write-Host "Property does not exist: $propertyNotExist" -ForegroundColor $(if($propertyNotExist -gt 0){'Red'}else{'Green'})
        Write-Host "Type not assignable: $typeNotAssignable" -ForegroundColor $(if($typeNotAssignable -gt 0){'Red'}else{'Green'})
        Write-Host "Duplicate identifier: $duplicateIdentifier" -ForegroundColor $(if($duplicateIdentifier -gt 0){'Red'}else{'Green'})
        Write-Host "Implicit any type: $implicitAny" -ForegroundColor $(if($implicitAny -gt 0){'Red'}else{'Green'})
        
        # Show the most common errors first
        Write-Host "`n=== TOP 10 ERRORS FOR FIXING ===" -ForegroundColor Yellow
        $errorLines | Select-Object -First 10 | ForEach-Object {
            Write-Host $_ -ForegroundColor Red
        }
        
        # Look for patterns in file names
        Write-Host "`n=== FILES WITH MOST ERRORS ===" -ForegroundColor Yellow
        $fileErrors = @{}
        $errorLines | ForEach-Object {
            if ($_ -match "^([^(]+)\(") {
                $file = $matches[1]
                if ($fileErrors.ContainsKey($file)) {
                    $fileErrors[$file]++
                } else {
                    $fileErrors[$file] = 1
                }
            }
        }
        
        $fileErrors.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 5 | ForEach-Object {
            Write-Host "$($_.Key): $($_.Value) errors" -ForegroundColor White
        }
        
    } else {
        Write-Host "No TypeScript errors found!" -ForegroundColor Green
    }
} catch {
    Write-Host "Error running analysis: $_" -ForegroundColor Red
}