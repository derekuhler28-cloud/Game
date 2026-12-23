#!/bin/bash
# Builds build/day08_audio.m4a: narration (build/day08_vo.wav) + synthesized score/SFX. Run from raven3d/.
# Tones are fixed-frequency, band-limited or phase-modulated, so nothing aliases.
set -e
D=99; A="s=44100:d=$D"
BOUNCE="if(eq(ld(1),0),196,if(eq(ld(1),1),261.63,if(eq(ld(1),2),220,if(eq(ld(1),3),293.66,if(eq(ld(1),4),196,if(eq(ld(1),5),329.63,if(eq(ld(1),6),293.66,246.94)))))))"
MEL="if(eq(ld(0),0),523.25,if(eq(ld(0),1),659.25,if(eq(ld(0),2),783.99,if(eq(ld(0),3),659.25,if(eq(ld(0),4),698.46,if(eq(ld(0),5),880,if(eq(ld(0),6),783.99,659.25)))))))"
SAD="if(eq(ld(3),0),220,if(eq(ld(3),1),261.63,if(eq(ld(3),2),329.63,if(eq(ld(3),3),440,if(eq(ld(3),4),329.63,261.63)))))"
BASS="if(eq(ld(2),0),110,if(eq(ld(2),1),110,if(eq(ld(2),2),146.83,130.81)))"

ffmpeg -loglevel error -y -i build/day08_vo.wav \
 -f lavfi -i "aevalsrc='between(t,0.2,9.7)*min(1,t/0.8)*min(1,(9.7-t)/0.4)*(0.06*sin(2*PI*(st(1,mod(floor(t*2.5),8))*0+$BOUNCE)*2*t)*exp(-7*mod(t,0.4)) + 0.025*(sin(2*PI*130.81*t)+0.7*sin(2*PI*196*t))) + between(t,9.8,14.3)*0.03*(sin(2*PI*220*t)+sin(2*PI*233.08*t))*(0.6+0.4*sin(2*PI*3*t))':$A" \
 -f lavfi -i "aevalsrc='between(t,14.4,29.5)*min(1,(t-14.4)/0.5)*(0.05*sin(2*PI*(st(0,mod(floor(t/0.3),8))*0+$MEL)*t)*exp(-8*mod(t,0.3)) + 0.022*(sin(2*PI*261.63*t)+0.7*sin(2*PI*392*t)))*if(between(t,21.8,26.3),0.4,1) + between(t,21.8,26.3)*0.04*(sin(2*PI*69.3*t)+sin(2*PI*73.4*t)) + between(t,26.4,26.6)*0.15*sin(2*PI*880*t)':$A" \
 -f lavfi -i "aevalsrc='between(t,29.6,42.1)*min(1,(t-29.6)/0.5)*(0.07*sin(2*PI*(st(2,mod(floor((t-29.6)/0.6),4))*0+$BASS)*t)*exp(-5*mod(t-29.6,0.3)) + 0.035*sin(2*PI*(st(0,mod(floor(t/0.15),8))*0+$MEL)*t)*exp(-12*mod(t,0.15))*lt(t,35.0)) + between(t,36.7,38.4)*0.05*(sin(2*PI*220*t)+sin(2*PI*207.65*t)) + between(t,38.6,42.1)*0.06*sin(2*PI*(st(0,mod(floor(t/0.25),8))*0+$MEL)*t)*exp(-6*mod(t,0.25))':$A" \
 -f lavfi -i "aevalsrc='between(t,42.2,52.7)*min(1,(t-42.2)/0.5)*(0.45*sin(2*PI*52*t)*exp(-18*mod(t,0.5)) + 0.07*(sin(2*PI*(st(2,mod(floor((t-42.2)),4))*0+$BASS)*t)+0.4*sin(4*PI*ld(2)*t))*exp(-3*mod(t,0.25))) + between(t,49.0,52.2)*0.12*sin(2*PI*2093*t)*exp(-30*mod(t-49,0.65)) + 0.06*(sin(2*PI*523.25*t)+sin(2*PI*659.25*t)+sin(2*PI*783.99*t)+sin(2*PI*1046.5*t))*gte(t,54.6)*exp(-0.8*max(0,t-54.6))*lt(t,57.4)':$A" \
 -f lavfi -i "aevalsrc='between(t,52.8,64.7)*min(1,(t-52.8)/1)*0.03*(sin(2*PI*196*t)+0.8*sin(2*PI*246.94*t)+0.7*sin(2*PI*293.66*t)+0.4*sin(2*PI*392*t)) + between(t,59.2,59.4)*0.2*sin(2*PI*110*t) + between(t,64.8,69.5)*min(1,(t-64.8)/0.5)*0.06*sin(2*PI*(st(0,mod(floor(t/0.35),8))*0+$MEL)*t)*exp(-6*mod(t,0.35)) + 0.1*sin(2*PI*1318.5*t)*(exp(-25*max(0,t-65.6))*gte(t,65.6)+exp(-25*max(0,t-67.4))*gte(t,67.4)+exp(-25*max(0,t-68.3))*gte(t,68.3))*lt(t,69.5)':$A" \
 -f lavfi -i "aevalsrc='between(t,69.7,83.5)*min(1,(t-69.7)/0.8)*(0.06*sin(2*PI*(st(3,mod(floor(t/0.35),6))*0+$SAD)*t)*exp(-4*mod(t,0.35)) + 0.03*(sin(2*PI*110*t)+sin(2*PI*164.81*t))*(0.7+0.3*sin(2*PI*0.5*t))) + 0.09*sin(2*PI*987.77*t)*(exp(-25*max(0,t-71))*gte(t,71)+exp(-25*max(0,t-74.2))*gte(t,74.2)+exp(-25*max(0,t-75.7))*gte(t,75.7)+exp(-25*max(0,t-77))*gte(t,77))*lt(t,79) + between(t,79.2,83.5)*0.05*(sin(2*PI*55*t)*(1+(t-79.2)/2))':$A" \
 -f lavfi -i "aevalsrc='between(t,83.6,98.6)*min(1,(t-83.6)/0.5)*min(1,(98.6-t)/1)*(0.07*sin(2*PI*(st(0,mod(floor(t/0.3),8))*0+$MEL)*t)*exp(-7*mod(t,0.3)) + 0.03*(sin(2*PI*130.81*t)+0.7*sin(2*PI*196*t))) + 0.2*sin(2*PI*880*t)*(exp(-20*max(0,t-89.5))*gte(t,89.5)+exp(-20*max(0,t-91.9))*gte(t,91.9))*lt(t,95)':$A" \
 -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.5:seed=8" \
 -f lavfi -i "anoisesrc=d=$D:c=white:a=0.5:seed=9" \
 -filter_complex "[0]volume=1.0[vo];\
[8]asplit=2[n1][n2];[n1]lowpass=f=700,volume='if(between(t,34.9,36.7),1.2*(0.6+0.4*sin(2*PI*14*t)),0)+if(between(t,31,34.9),0.18,0)+if(between(t,14.35,14.6)+between(t,64.75,65.0),0.5,0)':eval=frame[suck];\
[n2]highpass=f=500,lowpass=f=3000,volume='if(between(t,4.5,4.9)+between(t,43.0,43.4)+between(t,57.5,57.9)+between(t,79.2,79.6)+between(t,83.5,83.9),0.45,0)':eval=frame[whoosh];\
[9]bandpass=f=5000:width_type=o:w=1,volume='if(between(t,49.0,52.2)*lt(mod(t-49,0.65),0.08),0.5,0)+if(between(t,22.2,22.6),0.6,0)':eval=frame[click];\
[1][2][3][4][5][6][7][suck][whoosh][click]amix=inputs=10:normalize=0,lowpass=f=9500,volume=0.45[mus];\
[mus][vo]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.9:level=false,afade=t=out:st=97.8:d=1.2[a]" \
 -map "[a]" -ac 2 -ar 44100 -c:a aac -b:a 192k build/day08_audio.m4a
echo built build/day08_audio.m4a
