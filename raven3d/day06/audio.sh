#!/bin/bash
# Builds build/day06_audio.m4a: narration (build/day06_vo.wav from narrate.py) + synthesized score/SFX. Run from raven3d/.
# Tones are fixed-frequency, band-limited (a few harmonics) or phase-modulated, so nothing aliases.
set -e
D=93; A="s=44100:d=$D"
BOUNCE="if(eq(ld(1),0),196,if(eq(ld(1),1),261.63,if(eq(ld(1),2),220,if(eq(ld(1),3),293.66,if(eq(ld(1),4),196,if(eq(ld(1),5),329.63,if(eq(ld(1),6),293.66,246.94)))))))"
SAD="if(eq(ld(3),0),220,if(eq(ld(3),1),261.63,if(eq(ld(3),2),329.63,if(eq(ld(3),3),440,if(eq(ld(3),4),329.63,261.63)))))"
MEL_MAJOR="if(eq(ld(0),0),523.25,if(eq(ld(0),1),659.25,if(eq(ld(0),2),783.99,if(eq(ld(0),3),659.25,if(eq(ld(0),4),698.46,if(eq(ld(0),5),880,if(eq(ld(0),6),783.99,659.25)))))))"
# punk riff root per 2 beats (E E G A), 160 bpm
ROOT="if(eq(ld(4),0),82.41,if(eq(ld(4),1),82.41,if(eq(ld(4),2),98,110)))"
SQ="(sin(2*PI*ld(5)*t)+sin(6*PI*ld(5)*t)/3+sin(10*PI*ld(5)*t)/5+sin(14*PI*ld(5)*t)/7)"
SQ5="(sin(3*PI*ld(5)*t)+sin(9*PI*ld(5)*t)/3+sin(15*PI*ld(5)*t)/5)"
ffmpeg -loglevel error -y -i build/day06_vo.wav \
 -f lavfi -i "aevalsrc='between(t,0.2,9.6)*0.07*(sin(2*PI*55*t)+sin(2*PI*58.27*t)+0.5*sin(2*PI*82.4*t))*min(1,t/1.5) + between(t,9.6,12.6)*0.06*(sin(2*PI*233.08*t)+sin(2*PI*246.94*t)+sin(2*PI*349.23*t)+sin(2*PI*369.99*t))*exp(-0.8*max(0,t-9.6)) + between(t,17.8,30.1)*0.03*(sin(2*PI*466.16*t)+sin(2*PI*493.88*t)+sin(2*PI*698.46*t))*(0.6+0.4*sin(2*PI*9*t))*min(1,(t-17.8)/1.0)':$A" \
 -f lavfi -i "aevalsrc='between(t,12.8,17.7)*(0.16*sin(2*PI*(st(1,mod(floor(t*3),8))*0+$BOUNCE)/2*t)*exp(-9*mod(t,0.3333)) + 0.05*sin(2*PI*(st(1,mod(floor(t*3),8))*0+$BOUNCE)*t)*exp(-14*mod(t,0.3333))) + between(t,43.0,47.6)*(0.07*sin(2*PI*(st(1,mod(floor(t*8),8))*0+$BOUNCE)*2*t)*exp(-20*mod(t,0.125)) + 0.15*sin(2*PI*98*t)*exp(-12*mod(t,0.25)))':$A" \
 -f lavfi -i "aevalsrc='between(t,35.0,42.9)*min(1,(t-35)/0.3)*min(1,(42.9-t)/0.4)*(st(4,mod(floor((t-35)/0.75),4))*0+st(5,$ROOT)*0+0.07*($SQ+0.8*$SQ5)*(0.45+0.55*exp(-9*mod(t-35,0.1875))) + 0.7*sin(2*PI*52*t)*exp(-22*mod(t-35,0.375)))':$A" \
 -f lavfi -i "aevalsrc='between(t,51.8,68.0)*min(1,(t-51.8)/1.5)*min(1,(68-t)/0.6)*(0.075*sin(2*PI*(st(3,mod(floor(t*1.6),6))*0+$SAD)*t)*exp(-3*mod(t,0.625)) + 0.025*(sin(2*PI*110*t)+0.7*sin(2*PI*164.81*t))) + between(t,47.8,51.7)*0.06*sin(2*PI*659.25*t)*exp(-3*mod(t-47.8,1.25))*gt(t,47.9)':$A" \
 -f lavfi -i "aevalsrc='between(t,68.2,77.7)*min(1,(t-68.2)/0.8)*(0.04*(sin(2*PI*349.23*t)+0.8*sin(2*PI*440*t)+0.7*sin(2*PI*523.25*t)+0.4*sin(2*PI*659.25*t)) + 0.06*exp(-5*mod(t,0.5))*sin(2*PI*(st(0,mod(floor(t/0.5),8))*0+$MEL_MAJOR)*t)) + gte(t,82.2)*min(1,(t-82.2)/1.5)*(0.07*exp(-5*mod(t,0.5))*sin(2*PI*(st(0,mod(floor(t/0.5),8))*0+$MEL_MAJOR)*t) + 0.03*(sin(2*PI*130.81*t)+0.8*sin(2*PI*164.81*t)+0.7*sin(2*PI*196*t)))':$A" \
 -f lavfi -i "aevalsrc='0.06*(sin(2*PI*1046.5*t)*gte(t,68.4)*exp(-3*max(0,t-68.4))+sin(2*PI*1318.5*t)*gte(t,68.55)*exp(-3*max(0,t-68.55))+sin(2*PI*1568*t)*gte(t,68.7)*exp(-3*max(0,t-68.7))+sin(2*PI*2093*t)*gte(t,68.85)*exp(-3*max(0,t-68.85))) + 0.35*sin(2*PI*1800*t)*between(t,9.55,9.6) + 0.25*sin(2*PI*150*t)*between(t,77.9,79.4)*gt(sin(2*PI*4*t),0)*(0.5+0.5*sin(2*PI*60*t))':$A" \
 -f lavfi -i "aevalsrc='0.1*sin(2*PI*230*t + 4*sin(2*PI*7*t))*between(t,30.0,31.0)*sin(PI*(t-30))':$A" \
 -f lavfi -i "aevalsrc='0.85*sin(2*PI*50*t)*(gte(t,0.25)*exp(-3.5*(t-0.25))+gte(t,9.6)*exp(-3*max(0,t-9.6))+gte(t,17.9)*exp(-3*max(0,t-17.9))+gte(t,33.3)*exp(-12*max(0,t-33.3))+gte(t,68.2)*exp(-4*max(0,t-68.2))+gte(t,80.4)*exp(-2.5*max(0,t-80.4))+gte(t,73.6)*exp(-4*max(0,t-73.6)))':$A" \
 -f lavfi -i "aevalsrc='0.16*sin(2*PI*700*t+20*mod(t,0.15))*(between(t,83.9,84.02)*exp(-30*max(0,t-83.9))+between(t,86.1,86.22)*exp(-30*max(0,t-86.1))+between(t,88.7,88.82)*exp(-30*max(0,t-88.7))) + 0.05*sin(2*PI*900*t + 3*sin(2*PI*2*t))*between(t,44.0,47.3)*min(1,(t-44)*3)*min(1,(47.3-t)*3)':$A" \
 -f lavfi -i "aevalsrc='0.012*sgn(sin(2*PI*210*t+5*sin(2*PI*3*t)))*(0.5+0.5*sin(2*PI*0.7*t))*(between(t,0,26.3)+between(t,26.4,30.1)*0.4+between(t,30.1,93))':$A" \
 -f lavfi -i "anoisesrc=d=$D:c=white:a=0.5" \
 -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.6:seed=9" \
 -f lavfi -i "anoisesrc=d=$D:c=brown:a=1:seed=4" \
 -f lavfi -i "anoisesrc=d=$D:c=white:a=0.5:seed=3" \
 -filter_complex "[0]apad=whole_dur=$D,atrim=0:$D,volume=1.5,highpass=f=70,acompressor=threshold=0.2:ratio=3[vo];\
[11]bandpass=f=5200:width_type=o:w=1,volume='if(lt(t,9.6),0.25,if(lt(t,12),0.9,if(lt(t,30.1),0.5,if(between(t,38.4,43),0.45,0))))*(0.2+0.8*gt(sin(2*PI*31*t)*sin(2*PI*7.3*t),0.2))':eval=frame[skitter];\
[12]lowpass=f=2500,highpass=f=400,volume='0.07*if(between(t,68.2,82.2),0.5,1)':eval=frame[rain];\
[13]asplit=2[b1][b2];[b1]highpass=f=400,lowpass=f=2500,volume='if(between(t,32.5,33.2),0.6*sin(PI*(t-32.5)/0.7),0)+if(between(t,47.2,47.9),0.6*sin(PI*(t-47.2)/0.7),0)+if(between(t,9.5,10.1),0.5*sin(PI*(t-9.5)/0.6),0)':eval=frame[whoosh];\
[b2]lowpass=f=600,volume='if(between(t,12.9,17.6),0.5*pow(abs(sin(PI*1.5*(t-12.9))),6),0)':eval=frame[squelch];\
[14]asplit=2[w1][w2];[w1]bandpass=f=1400:width_type=o:w=2,volume='if(between(t,44.0,47.3),0.35*min(1,(t-44)*3)*min(1,(47.3-t)*3),0)':eval=frame[vacuum];\
[w2]highpass=f=3000,volume='if(between(t,35.0,42.9),0.3*exp(-18*mod(t-35+0.375,0.75)),0)':eval=frame[snare];\
[1][2][3][4][5][6][7][8][9][10][skitter][rain][whoosh][squelch][vacuum][snare]amix=inputs=16:normalize=0,lowpass=f=9500,volume=0.45[mus];\
[mus][vo]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.9:level=false,afade=t=out:st=91.8:d=1.2[a]" \
 -map "[a]" -ac 2 -ar 44100 -c:a aac -b:a 192k build/day06_audio.m4a
echo built build/day06_audio.m4a
