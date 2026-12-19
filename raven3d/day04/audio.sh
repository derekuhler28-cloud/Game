#!/bin/bash
# Builds build/day04_audio.m4a: narration (build/day04_vo.wav from narrate.py) + synthesized score/SFX. Run from raven3d/.
# All tones are fixed-frequency or phase-modulated (no (f0+df*sin)*t sweeps, which alias at large t).
set -e
D=88; A="s=44100:d=$D"
BASS="if(eq(ld(0),0),110,if(eq(ld(0),1),87.31,if(eq(ld(0),2),98,82.41)))"
SNEAK="if(eq(ld(1),0),440,if(eq(ld(1),1),0,if(eq(ld(1),2),523.25,if(eq(ld(1),3),493.88,if(eq(ld(1),4),440,if(eq(ld(1),5),0,if(eq(ld(1),6),392,415.3)))))))"
SPA="if(eq(ld(2),0),523.25,if(eq(ld(2),1),659.25,if(eq(ld(2),2),783.99,if(eq(ld(2),3),987.77,if(eq(ld(2),4),880,if(eq(ld(2),5),783.99,if(eq(ld(2),6),659.25,587.33)))))))"
MEL_MAJOR="if(eq(ld(0),0),523.25,if(eq(ld(0),1),659.25,if(eq(ld(0),2),783.99,if(eq(ld(0),3),659.25,if(eq(ld(0),4),698.46,if(eq(ld(0),5),880,if(eq(ld(0),6),783.99,659.25)))))))"
POPS="(gte(t,48.0)*exp(-55*max(0,t-48.0))*sin(2*PI*620*(t-48.0))+gte(t,48.6)*exp(-55*max(0,t-48.6))*sin(2*PI*700*(t-48.6))+gte(t,49.2)*exp(-55*max(0,t-49.2))*sin(2*PI*560*(t-49.2))+gte(t,49.8)*exp(-55*max(0,t-49.8))*sin(2*PI*760*(t-49.8))+gte(t,50.4)*exp(-55*max(0,t-50.4))*sin(2*PI*660*(t-50.4))+gte(t,51.0)*exp(-45*max(0,t-51.0))*sin(2*PI*820*(t-51.0)))"
ffmpeg -loglevel error -y -i build/day04_vo.wav \
 -f lavfi -i "aevalsrc='between(t,0.2,24.2)*min(1,(24.2-t)/0.6)*(0.24*sin(2*PI*(st(0,mod(floor(t*2),4))*0+$BASS)*t)*exp(-6*mod(t,0.5)) + 0.05*sin(2*PI*(st(1,mod(floor(t*4),8))*0+$SNEAK)*t)*exp(-9*mod(t,0.25)) + 0.015*sin(2*PI*6500*t)*exp(-90*mod(t+0.25,0.5)))':$A" \
 -f lavfi -i "aevalsrc='between(t,24.4,51.7)*min(1,(t-24.4)/1.5)*min(1,(51.7-t)/0.5)*(0.03*(sin(2*PI*261.63*t)+0.8*sin(2*PI*329.63*t)+0.7*sin(2*PI*392*t)+0.6*sin(2*PI*493.88*t))*(0.75+0.25*sin(2*PI*0.25*t)) + 0.05*sin(2*PI*(st(2,mod(floor(t*2.5),8))*0+$SPA)*t)*exp(-6*mod(t,0.4)) + 0.12*sin(2*PI*65.4*t)*exp(-5*mod(t,1.6)))':$A" \
 -f lavfi -i "aevalsrc='between(t,52.0,72.0)*min(1,(t-52)/0.6)*(0.04*(sin(2*PI*349.23*t)+0.8*sin(2*PI*440*t)+0.7*sin(2*PI*523.25*t)+0.4*sin(2*PI*659.25*t)) + 0.06*exp(-5*mod(t,0.5))*sin(2*PI*(st(0,mod(floor(t/0.5),8))*0+$MEL_MAJOR)*t))*(1-0.6*between(t,64.8,69.1)) + gte(t,72.8)*min(1,(t-72.8)/1.5)*(0.07*exp(-5*mod(t,0.5))*sin(2*PI*(st(0,mod(floor(t/0.5),8))*0+$MEL_MAJOR)*t) + 0.03*(sin(2*PI*130.81*t)+0.8*sin(2*PI*164.81*t)+0.7*sin(2*PI*196*t)))':$A" \
 -f lavfi -i "aevalsrc='0.9*sin(2*PI*52*t)*between(t,64.8,69.1)*(exp(-14*mod(t-64.8,0.75))+0.7*exp(-14*max(0,mod(t-64.8,0.75)-0.2))*gte(mod(t-64.8,0.75),0.2))':$A" \
 -f lavfi -i "aevalsrc='0.1*(sin(2*PI*659.25*t)*gte(t,24.2)*exp(-3*max(0,t-24.2))+sin(2*PI*523.25*t)*gte(t,24.55)*exp(-3*max(0,t-24.55))) + 0.06*(sin(2*PI*1046.5*t)*gte(t,52.2)*exp(-3*max(0,t-52.2))+sin(2*PI*1318.5*t)*gte(t,52.35)*exp(-3*max(0,t-52.35))+sin(2*PI*1568*t)*gte(t,52.5)*exp(-3*max(0,t-52.5))+sin(2*PI*2093*t)*gte(t,52.65)*exp(-3*max(0,t-52.65))) + 0.08*(sin(2*PI*1568*t)+0.6*sin(2*PI*2349.3*t))*gte(t,31.2)*exp(-4*max(0,t-31.2))':$A" \
 -f lavfi -i "aevalsrc='0.45*$POPS + 0.35*(gte(t,43.6)*exp(-30*max(0,t-43.6))*sin(2*PI*330*(t-43.6))+gte(t,44.0)*exp(-30*max(0,t-44.0))*sin(2*PI*300*(t-44.0)))':$A" \
 -f lavfi -i "aevalsrc='0.05*sin(2*PI*120*t)*between(t,19.6,24.2)*(0.7+0.3*gt(sin(2*PI*3.1*t),-0.8)) + 0.09*sin(2*PI*240*t + 4*sin(2*PI*7*t))*between(t,2.6,3.6)*sin(PI*(t-2.6))':$A" \
 -f lavfi -i "aevalsrc='0.22*sin(2*PI*420*t + 35*sin(2*PI*5*t))*between(t,72.0,72.4)*(1-(t-72)/0.4)':$A" \
 -f lavfi -i "aevalsrc='0.8*sin(2*PI*50*t)*(gte(t,0.25)*exp(-3.5*(t-0.25))+gte(t,24.2)*exp(-4*max(0,t-24.2))+gte(t,72.8)*exp(-3*max(0,t-72.8))+gte(t,34.3)*exp(-5*max(0,t-34.3)))':$A" \
 -f lavfi -i "aevalsrc='0.16*sin(2*PI*700*t+20*mod(t,0.15))*(between(t,77.9,78.02)*exp(-30*max(0,t-77.9))+between(t,80.3,80.42)*exp(-30*max(0,t-80.3))+between(t,82.7,82.82)*exp(-30*max(0,t-82.7)))':$A" \
 -f lavfi -i "anoisesrc=d=$D:c=white:a=0.5" \
 -f lavfi -i "anoisesrc=d=$D:c=brown:a=1:seed=4" \
 -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.6:seed=9" \
 -f lavfi -i "anoisesrc=d=$D:c=white:a=0.5:seed=3" \
 -filter_complex "[0]apad=whole_dur=$D,atrim=0:$D,volume=1.5,highpass=f=70,acompressor=threshold=0.2:ratio=3[vo];\
[11]bandpass=f=4700:width_type=q:w=8,volume='if(lt(t,24.2),0.9*gt(sin(2*PI*16*t),0.2)*gt(sin(2*PI*0.85*t),-0.1),0)':eval=frame[crick];\
[12]asplit=3[b1][b2][b3];[b1]lowpass=f=260,volume='if(between(t,4.7,23.0)+between(t,24.2,26.6),1.6*exp(-22*mod(t,0.46)),0)':eval=frame[steps];\
[b2]lowpass=f=500,volume='if(between(t,39.0,39.6),1.2*sin(PI*(t-39)/0.6),0)':eval=frame[squelch];\
[b3]highpass=f=500,lowpass=f=3000,volume='if(between(t,51.4,52.3),0.6*sin(PI*(t-51.4)/0.9),0)+if(between(t,72.6,73.2),0.5*sin(PI*(t-72.6)/0.6),0)+if(between(t,23.6,24.3),0.4*sin(PI*(t-23.6)/0.7),0)':eval=frame[whoosh];\
[13]highpass=f=2500,volume='if(between(t,34.3,38.8),0.35*min(1,(t-34.3)*2)*min(1,(38.8-t)*2),0)':eval=frame[steam];\
[14]bandpass=f=3200:width_type=o:w=1.2,volume='if(between(t,15.6,16.9),0.55*sin(PI*(t-15.6)/1.3),0)+if(between(t,17.0,18.0),0.7*sin(PI*(t-17.0)),0)+if(between(t,72.0,72.4),0.6,0)':eval=frame[hiss];\
[1][2][3][4][5][6][7][8][9][10][crick][steps][squelch][whoosh][steam][hiss]amix=inputs=16:normalize=0,lowpass=f=9500,volume=0.45[mus];\
[mus][vo]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.9:level=false,afade=t=out:st=86.8:d=1.2[a]" \
 -map "[a]" -ac 2 -ar 44100 -c:a aac -b:a 192k build/day04_audio.m4a
echo built build/day04_audio.m4a
