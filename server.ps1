$port = 3000
$prefix = 'http://localhost:3000/'
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)

try {
    $listener.Start()
    Write-Host 'Server running at http://localhost:3000/' -ForegroundColor Green
} catch {
    Write-Host 'Server error' -ForegroundColor Red
    exit 1
}

$rootFolder = $PSScriptRoot

while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $urlPath = $request.Url.LocalPath
        if ($urlPath -eq '/') { $urlPath = '/index.html' }
        
        $cleanPath = $urlPath.TrimStart('/').Replace('/', '\')
        $filePath = Join-Path $rootFolder $cleanPath

        if (Test-Path $filePath -PathType Leaf) {
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()

            if ($ext -eq '.html') { $response.ContentType = 'text/html; charset=utf-8' }
            elseif ($ext -eq '.css') { $response.ContentType = 'text/css; charset=utf-8' }
            elseif ($ext -eq '.js') { $response.ContentType = 'application/javascript; charset=utf-8' }
            elseif ($ext -eq '.json') { $response.ContentType = 'application/json; charset=utf-8' }
            else { $response.ContentType = 'application/octet-stream' }

            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
            $notFoundBytes = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
            $response.OutputStream.Write($notFoundBytes, 0, $notFoundBytes.Length)
        }
        $response.Close()
    } catch {
        # ignore error
    }
}
