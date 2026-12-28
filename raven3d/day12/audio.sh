#!/bin/bash
# Builds build/day12_audio.m4a: narration (build/day12_vo.wav) + synthesized score/SFX. Run from raven3d/.
set -e
D=97.6; A="s=44100:d=$D"
BOUNCE="if(eq(ld(1),0),196,if(eq(ld(1),1),261.63,if(eq(ld(1),2),220,if(eq(ld(1),3),293.66,if(eq(ld(1),4),196,if(eq(ld(1),5),329.63,if(eq(ld(1),6),293.66,246.94)))))))"
MEL="if(eq(ld(0),0),523.25,if(eq(ld(0),1),659.25,if(eq(ld(0),2),783.99,if(eq(ld(0),3),659.25,if(eq(ld(0),4),698.46,if(eq(ld(0),5),880,if(eq(ld(0),6),783.99,659.25)))))))"
SAD="if(eq(ld(3),0),440,if(eq(ld(3),1),392,if(eq(ld(3),2),349.23,329.63)))"
ffmpeg -loglevel error -y -i build/day12_vo.wav \
 -f lavfi -i "aevalsrc='between(t,0.2,32.0)*min(1,t/0.8)*min(1,(32.0-t)/0.5)*(0.06*sin(2*PI*(st(1,mod(floor(t*2.5),8))*0+$BOUNCE)*2*t)*exp(-7*mod(t,0.4)) + 0.025*(sin(2*PI*130.81*t)+0.7*sin(2*PI*196*t)))':$A" \
 -f lavfi -i "aevalsrc='between(t,32.2,42.7)*min(1,(t-32.2)/1)*min(1,(42.7-t)/0.4)*(0.07*sin(2*PI*(st(3,mod(floor((t-32.2)/1.3),4))*0+$SAD)*t)*(0.6+0.4*sin(2*PI*5*t))*exp(-1.2*mod(t-32.2,1.3)) + 0.03*(sin(2*PI*110*t)+sin(2*PI*130.81*t)))':$A" \
 -f lavfi -i "aevalsrc='between(t,42.8,52.1)*min(1,(t-42.8)/0.3)*min(1,(52.1-t)/0.4)*(0.35*sin(2*PI*52*t)*exp(-18*mod(t,0.5)) + 0.04*(sin(2*PI*82.41*t)+sin(2*PI*123.47*t)+sin(2*PI*164.81*t)))':$A" \
 -f lavfi -i "aevalsrc='between(t,52.2,85.5)*min(1,(t-52.2)/0.5)*min(1,(85.5-t)/0.4)*(0.45*sin(2*PI*58*t)*exp(-22*mod(t*2.2,1)/2.2) + 0.25*sin(2*PI*180*t)*exp(-30*mod(t*2.2+0.5,1)/2.2)*lt(t,56.4) + 0.05*sin(2*PI*(st(0,mod(floor(t/0.225),8))*0+$MEL)*t)*exp(-8*mod(t,0.225))*gte(t,71.8) + 0.03*(sin(2*PI*130.81*t)+0.7*sin(2*PI*196*t)))':$A" \
 -f lavfi -i "aevalsrc='between(t,85.6,97.1)*min(1,(t-85.6)/0.5)*min(1,(97.1-t)/1)*(0.07*sin(2*PI*(st(0,mod(floor(t/0.3),8))*0+$MEL)*t)*exp(-7*mod(t,0.3)) + 0.03*(sin(2*PI*130.81*t)+0.7*sin(2*PI*196*t))) + 0.2*sin(2*PI*880*t)*(exp(-20*max(0,t-87.5))*gte(t,87.5)+exp(-20*max(0,t-90))*gte(t,90))*lt(t,92)':$A" \
 -f lavfi -i "aevalsrc='0.05*sin(2*PI*(205+18*sin(2*PI*7*t))*t)*(0.5+0.5*sin(2*PI*0.7*t))*(between(t,10.2,32.0)+0.6*between(t,32.0,52.0)+0.5*between(t,52.2,56.4)+0.5*between(t,65,72))':$A" \
 -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.5:seed=8" \
 -filter_complex "[0]volume=1.0[vo];\
[7]highpass=f=500,lowpass=f=3000,volume='if(between(t,4.5,4.9)+between(t,19.0,19.6)+between(t,22.0,22.5)+between(t,52.0,52.4)+between(t,85.5,85.9),0.45,0)':eval=frame[whoosh];\
[1][2][3][4][5][6][whoosh]amix=inputs=7:normalize=0,lowpass=f=9500,volume=0.45[mus];\
[mus][vo]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.9:level=false,afade=t=out:st=96.4:d=1.2[a]" \
 -map "[a]" -ac 2 -ar 44100 -c:a aac -b:a 192k build/day12_audio.m4a
echo built build/day12_audio.m4a
