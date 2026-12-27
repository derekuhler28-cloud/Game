#!/bin/bash
# Builds build/day11_audio.m4a: narration (build/day11_vo.wav) + synthesized score/SFX. Run from raven3d/.
set -e
D=101.6; A="s=44100:d=$D"
BOUNCE="if(eq(ld(1),0),196,if(eq(ld(1),1),261.63,if(eq(ld(1),2),220,if(eq(ld(1),3),293.66,if(eq(ld(1),4),196,if(eq(ld(1),5),329.63,if(eq(ld(1),6),293.66,246.94)))))))"
MEL="if(eq(ld(0),0),523.25,if(eq(ld(0),1),659.25,if(eq(ld(0),2),783.99,if(eq(ld(0),3),659.25,if(eq(ld(0),4),698.46,if(eq(ld(0),5),880,if(eq(ld(0),6),783.99,659.25)))))))"
BASS="if(eq(ld(2),0),110,if(eq(ld(2),1),110,if(eq(ld(2),2),146.83,130.81)))"
ffmpeg -loglevel error -y -i build/day11_vo.wav \
 -f lavfi -i "aevalsrc='between(t,0.2,16.8)*min(1,t/0.8)*min(1,(16.8-t)/0.3)*(0.06*sin(2*PI*(st(1,mod(floor(t*2.5),8))*0+$BOUNCE)*2*t)*exp(-7*mod(t,0.4)) + 0.025*(sin(2*PI*130.81*t)+0.7*sin(2*PI*196*t))) ':$A" \
 -f lavfi -i "aevalsrc='between(t,17.0,44.2)*min(1,(t-17.0)/0.8)*(0.4*sin(2*PI*52*t)*exp(-18*mod(t,0.5)) + 0.06*(sin(2*PI*(st(2,mod(floor((t-17.0)),4))*0+$BASS)*t)+0.4*sin(4*PI*ld(2)*t))*exp(-3*mod(t,0.25)) + 0.025*(sin(2*PI*220*t)+sin(2*PI*277.18*t))*(0.6+0.4*sin(2*PI*0.3*t))) + 0.12*sin(2*PI*1568*t)*gte(t,41.8)*exp(-8*max(0,t-41.8))*lt(t,43)':$A" \
 -f lavfi -i "aevalsrc='between(t,46.4,59.6)*min(1,(t-46.4)/0.3)*(0.45*sin(2*PI*52*t)*exp(-18*mod(t,0.45)) + 0.07*sin(2*PI*(st(0,mod(floor(t/0.225),8))*0+$MEL)*t)*exp(-8*mod(t,0.225)) + 0.03*(sin(2*PI*130.81*t)+0.7*sin(2*PI*196*t))) + 0.07*(sin(2*PI*523.25*t)+sin(2*PI*659.25*t)+sin(2*PI*783.99*t))*(gte(t,46.4)*exp(-1.2*max(0,t-46.4))+gte(t,22.6)*exp(-2*max(0,t-22.6))+gte(t,28.4)*exp(-2*max(0,t-28.4)))':$A" \
 -f lavfi -i "aevalsrc='between(t,59.8,76.0)*min(1,(t-59.8)/0.5)*(0.06*sin(2*PI*(st(0,mod(floor(t/0.18),8))*0+$MEL)*(1+0.03*sin(2*PI*3*t))*t)*exp(-8*mod(t,0.18))) + between(t,76.0,85.7)*0.5*sin(2*PI*60*t)*exp(-22*mod(t*2.2,1)/2.2)*lt(t,81.0) + between(t,76.0,81.0)*0.25*sin(2*PI*180*t)*exp(-30*mod(t*2.2+0.5,1)/2.2) + 0.09*sin(2*PI*987.77*t)*(exp(-25*max(0,t-70.65))*gte(t,70.65)+exp(-25*max(0,t-73.2))*gte(t,73.2))*lt(t,75) + between(t,81.2,89.9)*0.04*(sin(2*PI*82.41*t)+sin(2*PI*123.47*t)+sin(2*PI*164.81*t))*min(1,(t-81.2)*2)':$A" \
 -f lavfi -i "aevalsrc='between(t,90.0,101.1)*min(1,(t-90.0)/0.5)*min(1,(101.1-t)/1)*(0.07*sin(2*PI*(st(0,mod(floor(t/0.3),8))*0+$MEL)*t)*exp(-7*mod(t,0.3)) + 0.03*(sin(2*PI*130.81*t)+0.7*sin(2*PI*196*t))) + 0.2*sin(2*PI*880*t)*(exp(-20*max(0,t-91.7))*gte(t,91.7)+exp(-20*max(0,t-94.3))*gte(t,94.3))*lt(t,97)':$A" \
 -f lavfi -i "anoisesrc=d=$D:c=white:a=0.5:seed=9" \
 -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.5:seed=8" \
 -filter_complex "[0]volume=1.0[vo];\
[6]asplit=2[w1][w2];[w1]bandpass=f=5000:width_type=o:w=1,volume='if(between(t,17.2,26.5)*lt(mod(t,0.65),0.08),0.7,0)+if(between(t,37.3,41.6),0.12,0)':eval=frame[snip];\
[w2]highpass=f=500,lowpass=f=3000,volume='if(between(t,4.5,4.9)+between(t,44.6,45.6)+between(t,59.5,59.9)+between(t,85.7,86.1)+between(t,89.9,90.3),0.45,0)':eval=frame[whoosh];\
[7]lowpass=f=300,volume='if(between(t,70.6,70.9)+between(t,73.3,73.5)+between(t,49.6,49.8),0.9,0)':eval=frame[thud];\
[1][2][3][4][5][snip][whoosh][thud]amix=inputs=8:normalize=0,lowpass=f=9500,volume=0.45[mus];\
[mus][vo]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.9:level=false,afade=t=out:st=100.4:d=1.2[a]" \
 -map "[a]" -ac 2 -ar 44100 -c:a aac -b:a 192k build/day11_audio.m4a
echo built build/day11_audio.m4a
