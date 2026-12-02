param(
    [ValidateSet('Preview', 'Bundle')][string]$Target = 'Preview',
    [string]$OutputDirectory
)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $projectRoot
$version = (Get-Content -LiteralPath (Join-Path $projectRoot 'package.json') -Raw | ConvertFrom-Json).version
$artifactDir = if ($OutputDirectory) { [System.IO.Path]::GetFullPath($OutputDirectory) } else { Join-Path $projectRoot ('artifacts\' + (Get-Date -Format 'yyyyMMdd-HHmmssfff')) }
$suffix = if ($Target -eq 'Preview') { 'preview.apk' } else { 'candidate.aab' }
$destination = Join-Path $artifactDir "Mushaf-Khalaf-$version-$suffix"
if (Test-Path -LiteralPath $destination) { throw "An artifact already exists at $destination. Choose another output directory." }
if (-not $env:JAVA_HOME -or -not $env:ANDROID_HOME) {
    throw 'Set JAVA_HOME to JDK 17+ and ANDROID_HOME to your Android SDK before building.'
}
$env:EXPO_NO_TELEMETRY = '1'
$env:CI = '1'
$env:GRADLE_USER_HOME = Join-Path $projectRoot '.local\gradle'
& npm.cmd run check
if ($LASTEXITCODE -ne 0) { throw 'Source verification failed.' }
$nativeTools = Join-Path $projectRoot '.local\native-tools'
New-Item -ItemType Directory -Force $nativeTools | Out-Null
$archive = Join-Path $nativeTools 'ninja-win.zip'
if (-not (Test-Path -LiteralPath $archive)) {
    Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/ninja-build/ninja/releases/download/v1.13.2/ninja-win.zip' -OutFile $archive
}
$expectedHash = '07fc8261b42b20e71d1720b39068c2e14ffcee6396b76fb7a795fb460b78dc65'
if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant() -ne $expectedHash) {
    throw 'The downloaded Ninja archive does not match the official release checksum.'
}
Expand-Archive -LiteralPath $archive -DestinationPath $nativeTools -Force
$localRoot = Join-Path $projectRoot '.local'
$mappedLetter = @('M', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z') | Where-Object { -not (Test-Path "${_}:\") } | Select-Object -First 1
if (-not $mappedLetter) { throw 'A free drive letter is needed for the temporary Windows native build mapping.' }
& subst.exe "${mappedLetter}:" $localRoot
if ($LASTEXITCODE -ne 0) { throw 'Could not create the temporary native build mapping.' }
$previousBuildRoot = $env:MUSHAF_NATIVE_BUILD_ROOT
$previousNinja = $env:MUSHAF_NINJA_PATH
try {
    $env:GRADLE_USER_HOME = "${mappedLetter}:/gradle"
    $env:MUSHAF_NATIVE_BUILD_ROOT = "${mappedLetter}:/native-build/cxx"
    $env:MUSHAF_NINJA_PATH = "${mappedLetter}:/native-tools/ninja.exe"
    & npx.cmd expo prebuild --platform android --no-install
    if ($LASTEXITCODE -ne 0) { throw 'Android generation failed.' }
    $gradleArgs = @('-p', 'android', '--max-workers=3', '--console=plain')
    if ($Target -eq 'Preview') {
        $gradleArgs += @(':app:assembleRelease', '-PreactNativeArchitectures=arm64-v8a,x86_64')
    } else {
        # A store candidate until secure production signing is configured.
        $gradleArgs += ':app:bundleRelease'
    }
    # Windows PowerShell turns redirected native stderr notes into errors.
    # Let Gradle finish before releasing the drive mapping; its exit code decides success.
    $previousErrorPreference = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        & .\android\gradlew.bat @gradleArgs 2>&1 | ForEach-Object { "$_" }
        $gradleExit = $LASTEXITCODE
    } finally {
        $ErrorActionPreference = $previousErrorPreference
    }
    if ($gradleExit -ne 0) { throw 'Android compilation failed.' }
} finally {
    $env:MUSHAF_NATIVE_BUILD_ROOT = $previousBuildRoot
    $env:MUSHAF_NINJA_PATH = $previousNinja
    & subst.exe "${mappedLetter}:" /D
}
New-Item -ItemType Directory -Force $artifactDir | Out-Null
if ($Target -eq 'Preview') {
    $source = Join-Path $projectRoot 'android\app\build\outputs\apk\release\app-release.apk'
} else {
    $source = Join-Path $projectRoot 'android\app\build\outputs\bundle\release\app-release.aab'
}
[System.IO.File]::Copy($source, $destination, $false)
$digest = (Get-FileHash -LiteralPath $destination -Algorithm SHA256).Hash.ToLowerInvariant()
[System.IO.File]::WriteAllText("$destination.sha256", "$digest  $([System.IO.Path]::GetFileName($destination))`n")
Write-Output "Built $destination"
Write-Output "SHA-256 $digest"
