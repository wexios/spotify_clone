$ErrorActionPreference = "Stop"

$apiUrl = "http://localhost:5000/api"
$authUrl = "$apiUrl/auth/register"
$uploadUrl = "$apiUrl/tracks/upload"

# 1. Create a dummy audio file
$audioPath = "dummy_track.mp3"
$audioBytes = [byte[]]::new(1024 * 100) # 100KB of zeros just for testing upload
[System.IO.File]::WriteAllBytes($audioPath, $audioBytes)

# 2. Register a test user
Write-Host "Registering test user..."
$userBody = @{
    username = "testuser"
    email = "test@spotifyclone.local"
    password = "password123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri $authUrl -Method Post -Body $userBody -ContentType "application/json"
Write-Host "User registered: $($response.username)"

# 3. Login to get token
Write-Host "Logging in..."
$loginUrl = "$apiUrl/auth/login"
$loginBody = @{
    email = "test@spotifyclone.local"
    password = "password123"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri $loginUrl -Method Post -Body $loginBody -ContentType "application/json"
$token = $loginResponse.token
Write-Host "Got token: $token"

# 4. Upload track
Write-Host "Uploading test track..."
$headers = @{ "Authorization" = "Bearer $token" }

# Using native powershell multipat/form-data is complex, using curl instead
$curlArgs = @(
    "-X", "POST",
    "-H", "Authorization: Bearer $token",
    "-F", "Title=Sample Test Track (Silent)",
    "-F", "AudioFile=@$audioPath",
    $uploadUrl
)
& curl.exe @curlArgs

Write-Host "Done!"
