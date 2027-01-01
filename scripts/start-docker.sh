#!/bin/sh
set -eu

case "${1:-}" in
	"") open_browser=true ;;
	--no-open) open_browser=false ;;
	*) echo "Usage: $0 [--no-open]" >&2; exit 2 ;;
esac
if [ "$#" -gt 1 ]; then
	echo "Usage: $0 [--no-open]" >&2
	exit 2
fi

SKIS_PORT=${SKIS_PORT:-4321}
case "$SKIS_PORT" in
	*[!0-9]*|"") echo "SKIS_PORT must be a port number from 1 to 65535." >&2; exit 2 ;;
esac
if [ "${#SKIS_PORT}" -gt 5 ] || [ "$SKIS_PORT" -lt 1 ] || [ "$SKIS_PORT" -gt 65535 ]; then
	echo "SKIS_PORT must be a port number from 1 to 65535." >&2
	exit 2
fi
export SKIS_PORT

if ! command -v docker >/dev/null 2>&1; then
	echo "Docker is not installed or is not on PATH." >&2
	exit 1
fi
if ! docker compose version >/dev/null 2>&1; then
	echo "Docker Compose is required." >&2
	exit 1
fi
if ! docker info >/dev/null 2>&1; then
	echo "Docker is not running. Start Docker Desktop and try again." >&2
	exit 1
fi

cd "$(dirname "$0")/.."
echo "Building and starting SKIS; waiting for the server to become healthy..."
docker compose up --detach --build --wait --wait-timeout 180

url="http://127.0.0.1:$SKIS_PORT/"
echo "SKIS is ready at $url"
if [ "$open_browser" = true ]; then
	if [ "$(uname -s)" = Darwin ] && command -v open >/dev/null 2>&1; then
		open "$url" || { echo "Could not open the browser; visit $url manually." >&2; exit 1; }
	elif command -v xdg-open >/dev/null 2>&1; then
		xdg-open "$url" || { echo "Could not open the browser; visit $url manually." >&2; exit 1; }
	else
		echo "Could not find a browser opener; visit $url manually." >&2
		exit 1
	fi
fi
