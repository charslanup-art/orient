$localHtmlPath = "e:\Arslan Desktop\Orient\index.html"
$liveDataPath = "e:\Arslan Desktop\Orient\live_data.json"

$liveData = Get-Content $liveDataPath -Raw | ConvertFrom-Json
$liveArray = $liveData.data

$jsArrayStr = "    let DATA = [" + [Environment]::NewLine
for ($i=0; $i -lt $liveArray.Count; $i++) {
    $b = $liveArray[$i]
    
    $areasJson = "[]"
    if ($b.areas -ne $null -and $b.areas.Count -gt 0) {
        if ($b.areas.Count -eq 1) {
            $areasJson = "[""$( $b.areas[0].Replace('"', '\"') )""]"
        } else {
            # Manually join to avoid powershell depth issues
            $areasJson = "[" + ($b.areas | ForEach-Object { '"{0}"' -f $_.Replace('"', '\"') }) -join "," + "]"
        }
    }

    $line = "      { id: $($b.id), center: `"$($b.center)`", soldTo: `"$($b.soldTo)`", workCenter: `"$($b.workCenter)`", city: `"$($b.city)`", province: `"$($b.province)`", areas: $areasJson }"
    if ($i -lt ($liveArray.Count - 1)) {
        $line += ","
    }
    $jsArrayStr += $line + [Environment]::NewLine
}
$jsArrayStr += "    ];"

$html = Get-Content $localHtmlPath -Raw
$regex = [regex]'(?s)    let DATA = \[\r?\n.*?\r?\n    \];'
$newHtml = $regex.Replace($html, $jsArrayStr)

[System.IO.File]::WriteAllText($localHtmlPath, $newHtml, [System.Text.Encoding]::UTF8)
Write-Output "Successfully updated index.html with live data."
