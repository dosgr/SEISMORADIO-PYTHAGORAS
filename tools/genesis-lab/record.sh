set -eu
BLOCK_SW=1 python dev/show.py >qa/video.log
for n in traditional symphony songs; do
 ffmpeg -loglevel error -y -i tmp/$n.webm -fps_mode cfr -r 15 -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -filter:v "pad=ceil(iw/2)*2:ceil(ih/2)*2" -c:a aac -movflags +faststart media/$n.mp4
 ffprobe -loglevel error -show_entries stream=codec_name,width,height,duration media/$n.mp4
 ffmpeg -hide_banner -i media/$n.mp4 -af volumedetect -f null - 2>&1|grep volume:
done
