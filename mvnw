#!/usr/bin/env sh
set -eu

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
PROPS_FILE="$SCRIPT_DIR/.mvn/wrapper/maven-wrapper.properties"
DIST_URL="https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip"

if [ -f "$PROPS_FILE" ]; then
    LINE="$(grep '^distributionUrl=' "$PROPS_FILE" || true)"
    if [ -n "$LINE" ]; then
        DIST_URL="${LINE#distributionUrl=}"
    fi
fi

ZIP_NAME="${DIST_URL##*/}"
MAVEN_DIR_NAME="${ZIP_NAME%-bin.zip}"
WRAPPER_BASE="${HOME}/.m2/wrapper/dists/${MAVEN_DIR_NAME}"
MAVEN_EXEC="${WRAPPER_BASE}/${MAVEN_DIR_NAME}/bin/mvn"

if [ ! -x "$MAVEN_EXEC" ]; then
    echo "[JobTracker] Downloading Apache Maven (${MAVEN_DIR_NAME})..."
    mkdir -p "$WRAPPER_BASE"
    ZIP_PATH="${WRAPPER_BASE}/${ZIP_NAME}"
    curl -fsSL "$DIST_URL" -o "$ZIP_PATH"
    unzip -q -o "$ZIP_PATH" -d "$WRAPPER_BASE"
    rm -f "$ZIP_PATH"
fi

exec "$MAVEN_EXEC" "$@"
