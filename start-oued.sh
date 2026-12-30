#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ -n "${JAVA_HOME:-}" ]; then
    exec "$JAVA_HOME/bin/java" tools/Oued.java "$@"
fi
exec java tools/Oued.java "$@"
