@echo off
setlocal
cd /d "%~dp0"
if not exist "_config.yml" (
  echo Run this file from the Jekyll website root.
  pause
  exit /b 1
)
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; $root=(Get-Location).Path; $stage=Join-Path ([IO.Path]::GetTempPath()) ('jekyll-source-'+[guid]::NewGuid()); New-Item -ItemType Directory -Path $stage | Out-Null; try { $dirs=@('_layouts','_includes','_sass','_data','assets/css','assets/js','.github/workflows','blog'); foreach($d in $dirs){if(Test-Path -LiteralPath $d){$dest=Join-Path $stage $d; New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null; Copy-Item -LiteralPath $d -Destination $dest -Recurse}}; foreach($f in @('_config.yml','Gemfile','Gemfile.lock','index.html','blog.html','404.html','.gitignore','LICENSE','LICENSE.txt','LICENSE.md','assets/images/minima-social-icons.svg')){if(Test-Path -LiteralPath $f){$dest=Join-Path $stage $f; New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null; Copy-Item -LiteralPath $f -Destination $dest}}; $zip=Join-Path $root ('jekyll-theme-source-'+(Get-Date -Format 'yyyyMMdd-HHmmss')+'.zip'); Compress-Archive -Path (Join-Path $stage '*') -DestinationPath $zip; Write-Host ('Created: '+$zip) } finally {Remove-Item -LiteralPath $stage -Recurse -Force}"
if errorlevel 1 (
  echo Export failed. See the error above.
  pause
  exit /b 1
)
echo Review the ZIP for private configuration or credentials before uploading.
pause
