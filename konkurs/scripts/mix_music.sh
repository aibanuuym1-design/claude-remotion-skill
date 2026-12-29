#!/bin/sh
# mix_music.sh video.mp4 music.wav out.mp4 : music ducked under the voice, video stream copied
ffmpeg -y -i "$1" -i "$2" -filter_complex "[1:a]loudnorm=I=-24:TP=-3:LRA=11,aresample=48000[m];[0:a]asplit=2[v][k];[m][k]sidechaincompress=threshold=0.05:ratio=2:attack=120:release=1100:knee=8,volume=-7dB[d];[v][d]amix=inputs=2:normalize=0,volume=1dB,alimiter=limit=0.84:level=false[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 224k -movflags +faststart "$3"
