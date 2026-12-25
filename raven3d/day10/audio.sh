#!/bin/bash
# Builds build/day10_audio.m4a: narration (build/day10_vo.wav) + synthesized score/SFX. Run from raven3d/.
set -e
D=95.6; A="s=44100:d=$D"
BOUNCE="if(eq(ld(1),0),196,if(eq(ld(1),1),261.63,if(eq(ld(1),2),220,if(eq(ld(1),3),293.66,if(eq(ld(1),4),196,if(eq(ld(1),5),329.63,if(eq(ld(1),6),293.66,246.94)))))))"
MEL="if(eq(ld(0),0),523.25,if(eq(ld(0),1),659.25,if(eq(ld(0),2),783.99,if(eq(ld(0),3),659.25,if(eq(ld(0),4),698.46,if(eq(ld(0),5),880,if(eq(ld(0),6),783.99,659.25)))))))"
BASS="if(eq(ld(2),0),110,if(eq(ld(2),1),110,if(eq(ld(2),2),146.83,130.81)))"
ffmpeg -loglevel error -y -i build/day10_vo.wav \
 -f lavfi -i "aevalsrc='between(t,0.2,13.5)*min(1,t/0.8)*min(1,(13.5-t)/0.3)*(0.06*sin(2*PI*(st(1,mod(floor(t*2.5),8))*0+$BOUNCE)*2*t)*exp(-7*mod(t,0.4)) + 0.025*(sin(2*PI*130.81*t)+0.7*sin(2*PI*196*t))) + between(t,13.6,13.9)*0.25*sin(2*PI*110*t)':$A" \
 -f lavfi -i "aevalsrc='between(t,16.2,39.5)*min(1,(t-16.2)/0.8)*(0.4*sin(2*PI*52*t)*exp(-18*mod(t,0.5)) + 0.06*(sin(2*PI*(st(2,mod(floor((t-16.2)),4))*0+$BASS)*t)+0.4*sin(4*PI*ld(2)*t))*exp(-3*mod(t,0.25)) + 0.025*(sin(2*PI*220*t)+sin(2*PI*277.18*t))*(0.6+0.4*sin(2*PI*0.3*t))) + 0.12*sin(2*PI*1568*t)*gte(t,25.6)*exp(-8*max(0,t-25.6))*lt(t,27)':$A" \
 -f lavfi -i "aevalsrc='between(t,39.6,65.1)*min(1,(t-39.6)/0.3)*(0.45*sin(2*PI*52*t)*exp(-18*mod(t,0.45)) + 0.07*sin(2*PI*(st(0,mod(floor(t/0.225),8))*0+$MEL)*t)*exp(-8*mod(t,0.225)) + 0.03*(sin(2*PI*130.81*t)+0.7*sin(2*PI*196*t))) + 0.07*(sin(2*PI*523.25*t)+sin(2*PI*659.25*t)+sin(2*PI*783.99*t))*(gte(t,39.6)*exp(-2*max(0,t-39.6))+gte(t,47.8)*exp(-2*max(0,t-47.8))+gte(t,56.6)*exp(-2*max(0,t-56.6)))':$A" \
 -f lavfi -i "aevalsrc='between(t,65.2,74.1)*min(1,(t-65.2)/0.5)*(0.06*sin(2*PI*(st(0,mod(floor(t/0.18),8))*0+$MEL)*(1+0.03*sin(2*PI*3*t))*t)*exp(-8*mod(t,0.18))) + between(t,74.2,81.3)*min(1,(t-74.2)/0.5)*0.04*(sin(2*PI*110*t)+sin(2*PI*164.81*t)) + 0.09*sin(2*PI*987.77*t)*(exp(-25*max(0,t-75.2))*gte(t,75.2)+exp(-25*max(0,t-76.6))*gte(t,76.6))*lt(t,78) + between(t,78.8,81.3)*0.05*(sin(2*PI*82.41*t)+sin(2*PI*123.47*t)+sin(2*PI*164.81*t))*min(1,(t-78.8)*2)':$A" \
 -f lavfi -i "aevalsrc='between(t,81.4,95.1)*min(1,(t-81.4)/0.5)*min(1,(95.1-t)/1)*(0.07*sin(2*PI*(st(0,mod(floor(t/0.3),8))*0+$MEL)*t)*exp(-7*mod(t,0.3)) + 0.03*(sin(2*PI*130.81*t)+0.7*sin(2*PI*196*t))) + 0.2*sin(2*PI*880*t)*(exp(-20*max(0,t-83.7))*gte(t,83.7)+exp(-20*max(0,t-86))*gte(t,86)+exp(-20*max(0,t-88.3))*gte(t,88.3))*lt(t,91)':$A" \
 -f lavfi -i "anoisesrc=d=$D:c=white:a=0.5:seed=9" \
 -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.5:seed=8" \
 -filter_complex "[0]volume=1.0[vo];\
[6]asplit=2[w1][w2];[w1]bandpass=f=5000:width_type=o:w=1,volume='if(between(t,9.8,13.5)*lt(mod(t,0.45),0.07),0.6,0)+if(between(t,69.9,70.3)*lt(mod(t,0.2),0.06),0.6,0)+if(between(t,25.6,25.75),0.8,0)':eval=frame[snip];\
[w2]highpass=f=500,lowpass=f=3000,volume='if(between(t,4.5,4.9)+between(t,16.1,16.5)+between(t,39.5,39.9)+between(t,47.7,48.1)+between(t,56.5,56.9)+between(t,81.3,81.7),0.45,0)+if(between(t,65.6,69.4),0.25*(0.5+0.5*sin(2*PI*1.6*t)),0)':eval=frame[whoosh];\
[7]lowpass=f=300,volume='if(between(t,13.4,13.8),0.9,0)':eval=frame[thud];\
[1][2][3][4][5][snip][whoosh][thud]amix=inputs=8:normalize=0,lowpass=f=9500,volume=0.45[mus];\
[mus][vo]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.9:level=false,afade=t=out:st=94.4:d=1.2[a]" \
 -map "[a]" -ac 2 -ar 44100 -c:a aac -b:a 192k build/day10_audio.m4a
echo built build/day10_audio.m4a
