#!/bin/bash
# Builds build/day09_audio.m4a: narration (build/day09_vo.wav) + synthesized score/SFX. Run from raven3d/.
set -e
D=95.5; A="s=44100:d=$D"
BOUNCE="if(eq(ld(1),0),196,if(eq(ld(1),1),261.63,if(eq(ld(1),2),220,if(eq(ld(1),3),293.66,if(eq(ld(1),4),196,if(eq(ld(1),5),329.63,if(eq(ld(1),6),293.66,246.94)))))))"
MEL="if(eq(ld(0),0),523.25,if(eq(ld(0),1),659.25,if(eq(ld(0),2),783.99,if(eq(ld(0),3),659.25,if(eq(ld(0),4),698.46,if(eq(ld(0),5),880,if(eq(ld(0),6),783.99,659.25)))))))"
SAD="if(eq(ld(3),0),220,if(eq(ld(3),1),261.63,if(eq(ld(3),2),329.63,if(eq(ld(3),3),440,if(eq(ld(3),4),329.63,261.63)))))"
BASS="if(eq(ld(2),0),110,if(eq(ld(2),1),110,if(eq(ld(2),2),146.83,130.81)))"
ffmpeg -loglevel error -y -i build/day09_vo.wav \
 -f lavfi -i "aevalsrc='between(t,0.2,10.5)*min(1,t/0.8)*min(1,(10.5-t)/0.4)*(0.06*sin(2*PI*(st(1,mod(floor(t*2.5),8))*0+$BOUNCE)*2*t)*exp(-7*mod(t,0.4)) + 0.025*(sin(2*PI*130.81*t)+0.7*sin(2*PI*196*t))) + 0.09*sin(2*PI*1318.5*t)*(exp(-25*max(0,t-11.4))*gte(t,11.4)+exp(-25*max(0,t-12.6))*gte(t,12.6)+exp(-25*max(0,t-14.2))*gte(t,14.2))*lt(t,15.7)':$A" \
 -f lavfi -i "aevalsrc='between(t,15.8,28.1)*min(1,(t-15.8)/0.5)*(0.06*sin(2*PI*(st(0,mod(floor(t/0.3),8))*0+$MEL)*t)*exp(-8*mod(t,0.3))*if(lt(t,21.4),0.6,1) + 0.022*(sin(2*PI*261.63*t)+0.7*sin(2*PI*392*t))) + 0.06*(sin(2*PI*523.25*t)+sin(2*PI*659.25*t)+sin(2*PI*783.99*t))*gte(t,21.6)*exp(-1.5*max(0,t-21.6))*lt(t,24.4)':$A" \
 -f lavfi -i "aevalsrc='between(t,28.2,48.5)*min(1,(t-28.2)/0.5)*(0.45*sin(2*PI*52*t)*exp(-18*mod(t,0.4))*if(gt(t,42.2),0.5,1) + 0.07*(sin(2*PI*(st(2,mod(floor((t-28.2)/0.8),4))*0+$BASS)*t)+0.4*sin(4*PI*ld(2)*t))*exp(-3*mod(t,0.2)) + 0.03*sin(2*PI*(st(0,mod(floor(t/0.2),8))*0+$MEL)*t)*exp(-10*mod(t,0.2))*between(t,32.8,42.1)) + between(t,42.2,48.5)*0.04*(sin(2*PI*69.3*t)+sin(2*PI*73.4*t))':$A" \
 -f lavfi -i "aevalsrc='between(t,48.6,53.1)*min(1,(t-48.6)/1)*(0.06*sin(2*PI*(st(3,mod(floor(t/0.45),6))*0+$SAD)*t)*exp(-4*mod(t,0.45))) + 0.14*sin(2*PI*880*t)*between(t,48.6,49.6)*(0.6+0.4*sin(2*PI*20*t)) + between(t,53.2,64.7)*min(1,(t-53.2)/1)*(0.035*(sin(2*PI*196*t)+0.8*sin(2*PI*246.94*t)+0.7*sin(2*PI*293.66*t)) + 0.05*sin(2*PI*(st(0,mod(floor(t/0.35),8))*0+$MEL)*t)*exp(-6*mod(t,0.35))*gt(t,58))':$A" \
 -f lavfi -i "aevalsrc='between(t,64.8,79.9)*min(1,(t-64.8)/0.8)*(0.06*sin(2*PI*(st(3,mod(floor(t/0.35),6))*0+$SAD)*t)*exp(-4*mod(t,0.35))*if(gt(t,75.8),0.4,1) + 0.03*(sin(2*PI*110*t)+sin(2*PI*164.81*t))) + 0.09*sin(2*PI*987.77*t)*(exp(-25*max(0,t-65.6))*gte(t,65.6)+exp(-25*max(0,t-67.2))*gte(t,67.2)+exp(-25*max(0,t-68.4))*gte(t,68.4))*lt(t,70) + between(t,76.6,79.9)*0.05*(sin(2*PI*82.41*t)+sin(2*PI*123.47*t))*(t-76.6)/3.3':$A" \
 -f lavfi -i "aevalsrc='between(t,80.0,95)*min(1,(t-80)/0.5)*min(1,(95-t)/1)*(0.07*sin(2*PI*(st(0,mod(floor(t/0.3),8))*0+$MEL)*t)*exp(-7*mod(t,0.3)) + 0.03*(sin(2*PI*130.81*t)+0.7*sin(2*PI*196*t))) + 0.2*sin(2*PI*880*t)*(exp(-20*max(0,t-85.9))*gte(t,85.9)+exp(-20*max(0,t-88.5))*gte(t,88.5))*lt(t,91)':$A" \
 -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.5:seed=8" \
 -f lavfi -i "anoisesrc=d=$D:c=white:a=0.5:seed=9" \
 -filter_complex "[0]volume=1.0[vo];\
[7]asplit=2[n1][n2];[n1]bandpass=f=700:width_type=o:w=2,volume='if(between(t,32.8,48.5),0.22*(0.7+0.3*sin(2*PI*0.7*t)),0)':eval=frame[chatter];\
[n2]highpass=f=500,lowpass=f=3000,volume='if(between(t,4.5,4.9)+between(t,24.5,24.9)+between(t,28.1,28.5)+between(t,64.7,65.1)+between(t,70.2,70.6)+between(t,80.0,80.4),0.45,0)+if(between(t,18.6,19.2)+between(t,20.6,21.2),0.3,0)':eval=frame[whoosh];\
[8]bandpass=f=4000:width_type=o:w=1,volume='if(between(t,16.0,21.3)*lt(mod(t,0.5),0.15),0.25,0)+if(between(t,44.4,44.5),1.5,0)+if(between(t,31.0,31.08),1.2,0)+if(between(t,54.7,55.5)*lt(mod(t,0.2),0.1),0.35,0)':eval=frame[scratch];\
[1][2][3][4][5][6][chatter][whoosh][scratch]amix=inputs=9:normalize=0,lowpass=f=9500,volume=0.45[mus];\
[mus][vo]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.9:level=false,afade=t=out:st=94.3:d=1.2[a]" \
 -map "[a]" -ac 2 -ar 44100 -c:a aac -b:a 192k build/day09_audio.m4a
echo built build/day09_audio.m4a
