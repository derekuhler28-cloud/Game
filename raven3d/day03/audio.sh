#!/bin/bash
# Builds build/day03_audio.m4a: narration (build/day03_vo.wav from narrate.py) + synthesized score/SFX. Run from raven3d/.
set -e
D=84; A="s=44100:d=$D"
MEL_MAJOR="if(eq(ld(0),0),523.25,if(eq(ld(0),1),659.25,if(eq(ld(0),2),783.99,if(eq(ld(0),3),659.25,if(eq(ld(0),4),698.46,if(eq(ld(0),5),880,if(eq(ld(0),6),783.99,659.25)))))))"
BASS="if(eq(ld(0),0),110,if(eq(ld(0),1),82.41,if(eq(ld(0),2),130.81,98)))"
SNEAK="if(eq(ld(1),0),440,if(eq(ld(1),1),0,if(eq(ld(1),2),523.25,if(eq(ld(1),3),493.88,if(eq(ld(1),4),440,if(eq(ld(1),5),0,if(eq(ld(1),6),392,415.3)))))))"
ffmpeg -loglevel error -y -i build/day03_vo.wav \
 -f lavfi -i "aevalsrc='between(t,0.2,34.6)*(0.28*sin(2*PI*(st(0,mod(floor(t*2),4))*0+$BASS)*t)*exp(-7*mod(t,0.5)) + 0.065*sin(2*PI*(st(1,mod(floor(t*4),8))*0+$SNEAK)*t)*exp(-10*mod(t,0.25)) + 0.02*sin(2*PI*7000*t)*exp(-90*mod(t+0.25,0.5)))':$A" \
 -f lavfi -i "aevalsrc='between(t,35.3,51.4)*0.035*(sin(2*PI*261.63*t)+0.8*sin(2*PI*329.63*t)+0.7*sin(2*PI*392*t)+0.4*sin(2*PI*523.25*t))*min(1,(t-35.3)/1.5) + gte(t,67.8)*(0.075*exp(-5*mod(t,0.5))*sin(2*PI*(st(0,mod(floor(t/0.5),8))*0+$MEL_MAJOR)*t) + 0.03*(sin(2*PI*130.81*t)+0.8*sin(2*PI*164.81*t)+0.7*sin(2*PI*196*t))*min(1,(t-67.8)/2))':$A" \
 -f lavfi -i "aevalsrc='between(t,51.5,67.7)*0.045*(sin(2*PI*55*t)+sin(2*PI*55.6*t)+0.6*sin(2*PI*65.4*t))*min(1,(t-51.5)/1)*(1-0.7*between(t,63.2,65.4))':$A" \
 -f lavfi -i "aevalsrc='0.012*sgn(sin(2*PI*210*t+5*sin(2*PI*3*t)))*(0.5+0.5*sin(2*PI*0.7*t))*(lt(t,9.6)+between(t,18.2,19.7)*2.5+between(t,19.8,25)*3+gte(t,42.1)*1.3)':$A" \
 -f lavfi -i "aevalsrc='0.08*(sin(2*PI*2093*t)+0.6*sin(2*PI*3136*t))*gte(t,31.0)*exp(-4*max(0,t-31.0)) + 0.06*(sin(2*PI*1046.5*t)*gte(t,35.3)*exp(-4*max(0,t-35.3))+sin(2*PI*1318.5*t)*gte(t,35.45)*exp(-4*max(0,t-35.45))+sin(2*PI*1568*t)*gte(t,35.6)*exp(-4*max(0,t-35.6))+sin(2*PI*2093*t)*gte(t,35.75)*exp(-4*max(0,t-35.75))) + 0.1*(sin(2*PI*1568*t)+0.6*sin(2*PI*2349.3*t))*gte(t,40.2)*exp(-3*max(0,t-40.2))':$A" \
 -f lavfi -i "aevalsrc='0.7*sin(2*PI*110*t)*(gte(t,46.3)*exp(-35*max(0,t-46.3))+gte(t,46.55)*exp(-35*max(0,t-46.55)))':$A" \
 -f lavfi -i "aevalsrc='0.22*sin(2*PI*170*t)*gt(sin(2*PI*28*t),0)*between(t,51.65,52.1) + 0.04*sin(2*PI*3000*t)*exp(-120*mod(t,0.12))*between(t,25.8,29.2)':$A" \
 -f lavfi -i "aevalsrc='0.8*sin(2*PI*50*t)*(gte(t,0.25)*exp(-3.5*(t-0.25))+gte(t,58.8)*exp(-4*max(0,t-58.8))+gte(t,63.0)*exp(-3*max(0,t-63.0))+gte(t,35.3)*exp(-4*max(0,t-35.3)))':$A" \
 -f lavfi -i "aevalsrc='0.16*sin(2*PI*700*t+20*mod(t,0.15))*(between(t,73.6,73.72)*exp(-30*max(0,t-73.6))+between(t,76.1,76.22)*exp(-30*max(0,t-76.1))+between(t,78.7,78.82)*exp(-30*max(0,t-78.7)))':$A" \
 -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.6" \
 -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.5:seed=7" \
 -f lavfi -i "anoisesrc=d=$D:c=brown:a=1" \
 -f lavfi -i "anoisesrc=d=$D:c=white:a=0.5:seed=3" \
 -filter_complex "[0]apad=whole_dur=$D,atrim=0:$D,volume=1.5,highpass=f=70,acompressor=threshold=0.2:ratio=3[vo];\
[10]highpass=f=900,lowpass=f=7000,volume='if(between(t,9.6,35.1),0.2*if(between(t,24.8,35.1),0.6,1),0)':eval=frame[water];\
[11]lowpass=f=2400,highpass=f=300,volume='0.12*between(t,51.5,84)':eval=frame[rain];\
[12]asplit=2[br1][br2];[br1]lowpass=f=170,volume='if(between(t,65.6,69.5),1.8*exp(-1.1*(t-65.6)),0)':eval=frame[thunder];\
[br2]highpass=f=500,lowpass=f=3000,volume='if(between(t,34.6,35.6),0.6*sin(PI*(t-34.6)),0)+if(between(t,52.35,52.95),0.6*sin(PI*(t-52.35)/0.6),0)+if(between(t,23.3,24.3),0.4*sin(PI*(t-23.3)),0)':eval=frame[whoosh];\
[13]bandpass=f=3500:width_type=o:w=1.5,volume='if(between(t,25.3,30.4),0.5*(0.35+0.65*abs(sin(t*15))),0)':eval=frame[scrub];\
[1][2][3][4][5][6][7][8][9][water][rain][thunder][whoosh][scrub]amix=inputs=14:normalize=0,lowpass=f=9500,volume=0.45[mus];\
[mus][vo]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.9:level=false,afade=t=out:st=82.8:d=1.2[a]" \
 -map "[a]" -ac 2 -ar 44100 -c:a aac -b:a 192k build/day03_audio.m4a
echo built build/day03_audio.m4a
