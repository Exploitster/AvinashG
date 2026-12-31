#!/usr/bin/env bash
# Regenerate the responsive sizes of the portrait.
# Requires ImageMagick with WebP support; not run during deployment.
set -euo pipefail
cd "$(dirname "$0")/.."
convert assets/images/avinash-portrait.webp -resize 480x -quality 80 assets/images/avinash-portrait-480.webp
convert assets/images/avinash-portrait.webp -resize 768x -quality 82 assets/images/avinash-portrait-768.webp
