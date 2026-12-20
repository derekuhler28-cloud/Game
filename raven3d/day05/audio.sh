#!/bin/bash
# Builds build/day05_audio.m4a: narration (build/day05_vo.wav from narrate.py) + synthesized score/SFX. Run from raven3d/.
# Every tone is fixed-frequency or phase-modulated (sin(2*PI*f*t + beta*sin(...))) so nothing aliases at large t.
set -e
D=97; A="s=44100:d=$D"
SPA="if(eq(ld(2),0),523.25,if(eq(ld(2),1),659.25,if(eq(ld(2),2),783.99,if(eq(ld(2),3),987.77,if(eq(ld(2),4),880,if(eq(ld(2),5),783.99,if(eq(ld(2),6),659.25,587.33)))))))"
BOUNCE="if(eq(ld(1),0),392,if(eq(ld(1),1),523.25,if(eq(ld(1),2),440,if(eq(ld(1),3),587.33,if(eq(ld(1),4),392,if(eq(ld(1),5),659.25,if(eq(ld(1),6),587.33,493.88)))))))"
SAD="if(eq(ld(3),0),220,if(eq(ld(3),1),261.63,if(eq(ld(3),2),329.63,if(eq(ld(3),3),440,if(eq(ld(3),4),329.63,261.63)))))"
MEL_MAJOR="if(eq(ld(0),0),523.25,if(eq(ld(0),1),659.25,if(eq(ld(0),2),783.99,if(eq(ld(0),3),659.25,if(eq(ld(0),4),698.46,if(eq(ld(0),5),880,if(eq(ld(0),6),783.99,659.25)))))))"
ffmpeg -loglevel error -y -i build/day05_vo.wav \
 -f lavfi -i "aevalsrc='between(t,0.2,19.5)*min(1,(19.5-t)/0.5)*(0.028*(sin(2*PI*261.63*t)+0.8*sin(2*PI*329.63*t)+0.7*sin(2*PI*392*t)+0.6*sin(2*PI*493.88*t))*(0.75+0.25*sin(2*PI*0.25*t)) + 0.045*sin(2*PI*(st(2,mod(floor(t*2.5),8))*0+$SPA)*t)*exp(-6*mod(t,0.4))) + between(t,19.6,35.1)*(0.07*sin(2*PI*(st(1,mod(floor(t*4),8))*0+$BOUNCE)*t)*exp(-14*mod(t,0.25)) + 0.16*sin(2*PI*98*t)*exp(-9*mod(t,0.5)))':$A" \
 -f lavfi -i "aevalsrc='between(t,35.2,48.5)*min(1,(t-35.2)/1.0)*(0.07*(sin(2*PI*55*t)+sin(2*PI*55.7*t)+0.6*sin(2*PI*77.8*t)) + 0.03*sin(2*PI*233.08*t)*(0.5+0.5*sin(2*PI*0.5*t))) + between(t,56.2,67.4)*min(1,(t-56.2)/0.8)*(0.04*(sin(2*PI*349.23*t)+0.8*sin(2*PI*440*t)+0.7*sin(2*PI*523.25*t)+0.4*sin(2*PI*659.25*t)) + 0.055*exp(-5*mod(t,0.5))*sin(2*PI*(st(0,mod(floor(t/0.5),8))*0+$MEL_MAJOR)*t))':$A" \
 -f lavfi -i "aevalsrc='between(t,67.8,84.7)*min(1,(t-67.8)/1.5)*(0.075*sin(2*PI*(st(3,mod(floor(t*1.6),6))*0+$SAD)*t)*exp(-3*mod(t,0.625)) + 0.025*(sin(2*PI*110*t)+0.7*sin(2*PI*164.81*t))) + between(t,83.3,84.7)*0.05*(sin(2*PI*220*t)+sin(2*PI*261.63*t)+sin(2*PI*329.63*t))*min(1,(84.7-t)/0.6) + gte(t,84.8)*min(1,(t-84.8)/1.5)*(0.07*exp(-5*mod(t,0.5))*sin(2*PI*(st(0,mod(floor(t/0.5),8))*0+$MEL_MAJOR)*t) + 0.03*(sin(2*PI*130.81*t)+0.8*sin(2*PI*164.81*t)+0.7*sin(2*PI*196*t)))':$A" \
 -f lavfi -i "aevalsrc='0.12*sin(2*PI*700*t + 133*sin(2*PI*1.5*t))*between(t,50.2,55.8)*min(1,(55.8-t)/0.5) + 0.06*sin(2*PI*3100*t)*between(t,50.2,51.8)*gt(sin(2*PI*4*t),0) + 0.05*sin(2*PI*3100*t)*between(t,52.0,52.25)*(1-(t-52)/0.25)':$A" \
 -f lavfi -i "aevalsrc='0.09*(sin(2*PI*1318.5*t)+0.5*sin(2*PI*1975.5*t))*gte(t,1.5)*exp(-5*max(0,t-1.5)) + 0.03*sin(2*PI*2400*t)*between(t,1.8,3.7)*exp(-60*mod(t,0.11)) + 0.06*(sin(2*PI*1046.5*t)*gte(t,56.2)*exp(-3*max(0,t-56.2))+sin(2*PI*1318.5*t)*gte(t,56.35)*exp(-3*max(0,t-56.35))+sin(2*PI*1568*t)*gte(t,56.5)*exp(-3*max(0,t-56.5))+sin(2*PI*2093*t)*gte(t,56.65)*exp(-3*max(0,t-56.65)))':$A" \
 -f lavfi -i "aevalsrc='0.05*(sin(2*PI*480*t)+sin(2*PI*620*t))*between(t,32.3,34.6)*gt(mod(t-32.3,1.2),0.0)*lt(mod(t-32.3,1.2),0.6)':$A" \
 -f lavfi -i "aevalsrc='0.012*sgn(sin(2*PI*210*t+5*sin(2*PI*3*t)))*(0.5+0.5*sin(2*PI*0.7*t))*(between(t,0,44.8)+between(t,44.8,48.4)*3*(48.4-t)/3.6+between(t,67.6,97))':$A" \
 -f lavfi -i "aevalsrc='0.1*sin(2*PI*230*t + 4*sin(2*PI*7*t))*between(t,35.2,36.2)*sin(PI*(t-35.2)) + 0.08*sin(2*PI*180*t + 5*sin(2*PI*6*t))*between(t,81.8,82.9)*sin(PI*(t-81.8)/1.1)':$A" \
 -f lavfi -i "aevalsrc='0.8*sin(2*PI*50*t)*(gte(t,0.25)*exp(-3.5*(t-0.25))+gte(t,19.6)*exp(-5*max(0,t-19.6))+gte(t,35.2)*exp(-3*max(0,t-35.2))+gte(t,56.2)*exp(-4*max(0,t-56.2))+gte(t,67.6)*exp(-3*max(0,t-67.6))+gte(t,84.8)*exp(-3*max(0,t-84.8)))':$A" \
 -f lavfi -i "aevalsrc='0.16*sin(2*PI*700*t+20*mod(t,0.15))*(between(t,89.1,89.22)*exp(-30*max(0,t-89.1))+between(t,91.3,91.42)*exp(-30*max(0,t-91.3))+between(t,93.5,93.62)*exp(-30*max(0,t-93.5)))':$A" \
 -f lavfi -i "anoisesrc=d=$D:c=white:a=0.5" \
 -f lavfi -i "anoisesrc=d=$D:c=brown:a=1:seed=4" \
 -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.6:seed=9" \
 -f lavfi -i "anoisesrc=d=$D:c=white:a=0.5:seed=3" \
 -filter_complex "[0]apad=whole_dur=$D,atrim=0:$D,volume=1.5,highpass=f=70,acompressor=threshold=0.2:ratio=3[vo];\
[11]bandpass=f=2500:width_type=o:w=1.5,volume='if(between(t,23.3,25.1),0.45*(0.3+0.7*abs(sin(t*16))),0)+if(between(t,25.1,25.4),0.9*(1-(t-25.1)/0.3),0)+if(between(t,27.2,31.5),0.55*(0.3+0.7*abs(sin(t*30))),0)':eval=frame[scrub];\
[12]asplit=3[b1][b2][b3];[b1]lowpass=f=220,volume='if(between(t,35.3,38.0),2.2*exp(-14*mod(t-35.3,0.5)),0)+if(between(t,67.6,70.4),1.4*exp(-22*mod(t,0.46)),0)':eval=frame[steps];\
[b2]lowpass=f=700,volume='if(between(t,36.0,48.4),0.5*pow(abs(sin(PI*0.35*(t-36))),3),0)':eval=frame[breath];\
[b3]highpass=f=400,lowpass=f=2500,volume='if(between(t,52.2,53.8),0.9*sin(PI*(t-52.2)/1.6),0)+if(between(t,67.1,67.9),0.4*sin(PI*(t-67.1)/0.8),0)':eval=frame[whoosh];\
[13]highpass=f=3000,volume='if(between(t,49.6,50.2),0.8*(1-(t-49.6)/0.6),0)+if(between(t,50.3,50.9),0.8*(1-(t-50.3)/0.6),0)+if(between(t,51.0,51.6),0.8*(1-(t-51.0)/0.6),0)+if(between(t,51.6,55.5),0.18,0)':eval=frame[hiss];\
[14]bandpass=f=900:width_type=o:w=2,volume='if(between(t,48.6,56.0),0.25*min(1,(t-48.6))*min(1,(56-t)),0)':eval=frame[smoke];\
[1][2][3][4][5][6][7][8][9][10][scrub][steps][breath][whoosh][hiss][smoke]amix=inputs=16:normalize=0,lowpass=f=9500,volume=0.45[mus];\
[mus][vo]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.9:level=false,afade=t=out:st=95.8:d=1.2[a]" \
 -map "[a]" -ac 2 -ar 44100 -c:a aac -b:a 192k build/day05_audio.m4a
echo built build/day05_audio.m4a
