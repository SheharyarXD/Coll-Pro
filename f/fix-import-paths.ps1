# Script to fix all import path inconsistencies

Write-Host "Fixing import path inconsistencies..." -ForegroundColor Yellow

# Get all TypeScript/TSX files except stories
$files = Get-ChildItem -Path "src" -Include "*.ts", "*.tsx" -Recurse | Where-Object { $_.FullName -notmatch "stories" }

$fixedCount = 0

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content
    
    # Fix relative imports to absolute imports for common patterns
    $content = $content -replace 'from [''"]\.\.\/components\/ui\/', "from '@/components/ui/"
    $content = $content -replace 'from [''"]\.\.\/\.\.\/components\/ui\/', "from '@/components/ui/"
    $content = $content -replace 'from [''"]\.\.\/types\/', "from '@/types/"
    $content = $content -replace 'from [''"]\.\.\/\.\.\/types\/', "from '@/types/"
    $content = $content -replace 'from [''"]\.\.\/contexts\/', "from '@/contexts/"
    $content = $content -replace 'from [''"]\.\.\/\.\.\/contexts\/', "from '@/contexts/"
    $content = $content -replace 'from [''"]\.\.\/hooks\/', "from '@/hooks/"
    $content = $content -replace 'from [''"]\.\.\/\.\.\/hooks\/', "from '@/hooks/"
    $content = $content -replace 'from [''"]\.\.\/lib\/', "from '@/lib/"
    $content = $content -replace 'from [''"]\.\.\/\.\.\/lib\/', "from '@/lib/"
    $content = $content -replace 'from [''"]\.\.\/services\/', "from '@/services/"
    $content = $content -replace 'from [''"]\.\.\/\.\.\/services\/', "from '@/services/"
    $content = $content -replace 'from [''"]\.\.\/utils\/', "from '@/utils/"
    $content = $content -replace 'from [''"]\.\.\/\.\.\/utils\/', "from '@/utils/"

    if ($content -ne $originalContent) {
        Set-Content $file.FullName -Value $content -Encoding UTF8
        $fixedCount++
        Write-Host "Fixed imports in: $($file.Name)" -ForegroundColor Green
    }
}

Write-Host "Fixed import paths in $fixedCount files" -ForegroundColor Cyan