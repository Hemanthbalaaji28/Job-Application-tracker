@echo off
setlocal EnableDelayedExpansion

set "PROJECT_DIR=%~dp0"
set "PROPS_FILE=%PROJECT_DIR%.mvn\wrapper\maven-wrapper.properties"
set "DIST_URL=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip"

if exist "%PROPS_FILE%" (
    for /f "usebackq tokens=1,* delims==" %%A in ("%PROPS_FILE%") do (
        if /i "%%A"=="distributionUrl" set "DIST_URL=%%B"
    )
)

for %%F in ("%DIST_URL%") do set "ZIP_NAME=%%~nxF"
set "MAVEN_DIR_NAME=%ZIP_NAME:-bin.zip=%"
set "WRAPPER_BASE=%USERPROFILE%\.m2\wrapper\dists\%MAVEN_DIR_NAME%"
set "MAVEN_EXEC=%WRAPPER_BASE%\%MAVEN_DIR_NAME%\bin\mvn.cmd"

if not exist "%MAVEN_EXEC%" (
    echo [JobTracker] Downloading Apache Maven ^(%MAVEN_DIR_NAME%^) for first-time setup...
    if not exist "%WRAPPER_BASE%" mkdir "%WRAPPER_BASE%"
    set "ZIP_PATH=%WRAPPER_BASE%\%ZIP_NAME%"
    powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri '%DIST_URL%' -OutFile '!ZIP_PATH!' -UseBasicParsing; Expand-Archive -Path '!ZIP_PATH!' -DestinationPath '%WRAPPER_BASE%' -Force; Remove-Item '!ZIP_PATH!' -Force"
    if errorlevel 1 (
        echo [JobTracker] ERROR: Failed to download or extract Maven from %DIST_URL%
        exit /b 1
    )
)

if not defined JAVA_HOME (
    for /d %%D in ("C:\Program Files\Java\jdk-*") do (
        if exist "%%~fD\bin\javac.exe" set "JAVA_HOME=%%~fD"
    )
)

if not defined JAVA_HOME (
    for /f "delims=" %%J in ('where javac 2^>nul') do (
        if not defined JAVA_HOME (
            for %%D in ("%%~dpJ..") do (
                if exist "%%~fD\release" set "JAVA_HOME=%%~fD"
            )
        )
    )
)

if not defined JAVA_HOME (
    echo [JobTracker] ERROR: JAVA_HOME is not set and JDK was not found. Please set JAVA_HOME to your JDK 21 folder.
    exit /b 1
)

call "%MAVEN_EXEC%" %*
exit /b %ERRORLEVEL%
