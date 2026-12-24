#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
docker compose up -d --build --pull always
exec docker compose restart nginx
