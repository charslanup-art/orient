# Read the file as raw bytes and re-encode properly
$path = "e:\Arslan Desktop\Orient\index.html"

# Read using Windows-1252 (Latin-1 superset) which is what broke it
$wrongContent = [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::GetEncoding(1252))

# Re-encode as proper UTF-8
$utf8Bytes = [System.Text.Encoding]::GetEncoding(1252).GetBytes($wrongContent)
$fixedContent = [System.Text.Encoding]::UTF8.GetString($utf8Bytes)

# Write back as UTF-8 without BOM
[System.IO.File]::WriteAllText($path, $fixedContent, (New-Object System.Text.UTF8Encoding $false))

Write-Output "Done - re-encoded as UTF-8"
