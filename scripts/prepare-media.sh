#!/usr/bin/env bash
# Prepares the films for smooth scroll-scrubbing. Needs ffmpeg with libwebp and libx264.
# Run from the repo root after placing:
#   public/media/movement.mp4   (hero film, supplied separately)
#   public/media/journey.mp4    (copy from reference/prototype/assets/)
set -euo pipefail
M=public/media
[ -f "$M/movement.mp4" ] || { echo "Missing $M/movement.mp4: ask Pete for it. Do not build a stand-in."; exit 1; }
[ -f "$M/journey.mp4" ]  || cp reference/prototype/assets/journey.mp4 "$M/journey.mp4"

# Hero: WebP image sequence, 0 to 13.4 s at 24 fps (about 322 frames), desktop and mobile sizes
mkdir -p "$M/movement/1920" "$M/movement/960"
ffmpeg -y -ss 0 -t 13.4 -i "$M/movement.mp4" -vf "fps=24,scale=1920:-2:flags=lanczos" -c:v libwebp -quality 78 -compression_level 5 "$M/movement/1920/%04d.webp"
ffmpeg -y -ss 0 -t 13.4 -i "$M/movement.mp4" -vf "fps=24,scale=960:-2:flags=lanczos"  -c:v libwebp -quality 74 -compression_level 5 "$M/movement/960/%04d.webp"
ls "$M/movement/1920" | wc -l | xargs echo "hero frames:"

# About film: all-intra H.264 (every frame a keyframe) so currentTime seeks are instant
ffmpeg -y -i "$M/journey.mp4" -an -c:v libx264 -preset veryfast -crf 23 -g 1 -keyint_min 1 -pix_fmt yuv420p -movflags +faststart "$M/journey-scrub-720.mp4"
ffmpeg -y -i "$M/journey.mp4" -an -vf "scale=-2:1080:flags=lanczos" -c:v libx264 -preset veryfast -crf 24 -g 1 -keyint_min 1 -pix_fmt yuv420p -movflags +faststart "$M/journey-scrub-1080.mp4"

# Posters
cp reference/prototype/assets/poster.jpg "$M/movement-poster.jpg"
cp reference/prototype/assets/journey-poster.jpg "$M/journey-poster.jpg"
echo "Done."
