#!/bin/bash
# Builds build/day07_audio.m4a: narration (build/day07_vo.wav), Ashley's off-key vocal (build/day07_ashley.wav, kept out of the
# narration mix by narrate.py and roughed up here) and a synthesized score/SFX. Run from raven3d/.
# Tones are fixed-frequency, band-limited (a few harmonics) or phase-modulated, so nothing aliases.
set -e
D=109.5; A="s=44100:d=$D"
BOUNCE="if(eq(ld(1),0),196,if(eq(ld(1),1),261.63,if(eq(ld(1),2),220,if(eq(ld(1),3),293.66,if(eq(ld(1),4),196,if(eq(ld(1),5),329.63,if(eq(ld(1),6),293.66,246.94)))))))"
SAD="if(eq(ld(3),0),220,if(eq(ld(3),1),261.63,if(eq(ld(3),2),329.63,if(eq(ld(3),3),440,if(eq(ld(3),4),329.63,261.63)))))"
MEL="if(eq(ld(0),0),523.25,if(eq(ld(0),1),659.25,if(eq(ld(0),2),783.99,if(eq(ld(0),3),659.25,if(eq(ld(0),4),698.46,if(eq(ld(0),5),880,if(eq(ld(0),6),783.99,659.25)))))))"
BASS="if(eq(ld(2),0),110,if(eq(ld(2),1),110,if(eq(ld(2),2),146.83,130.81)))"
ROOT="if(eq(ld(4),0),82.41,if(eq(ld(4),1),82.41,if(eq(ld(4),2),98,110)))"
SQ="(sin(2*PI*ld(5)*t)+sin(6*PI*ld(5)*t)/3+sin(10*PI*ld(5)*t)/5+sin(14*PI*ld(5)*t)/7)"
SQ5="(sin(3*PI*ld(5)*t)+sin(9*PI*ld(5)*t)/3+sin(15*PI*ld(5)*t)/5)"
BAND="(between(t,76,94.6)*if(between(t,88.6,94.6),0.35,1)*(1-between(t,94.4,94.6)*(t-94.4)*5))"

ffmpeg -loglevel error -y -i build/day07_vo.wav -i build/day07_ashley.wav \
 -f lavfi -i "aevalsrc='between(t,0.2,9.7)*min(1,t/0.8)*min(1,(9.7-t)/0.4)*(0.06*sin(2*PI*(st(1,mod(floor(t*2.5),8))*0+$BOUNCE)*2*t)*exp(-7*mod(t,0.4)) + 0.025*(sin(2*PI*130.81*t)+0.7*sin(2*PI*196*t))) + between(t,9.8,14.6)*0.05*(sin(2*PI*73.42*t)+sin(2*PI*77.78*t))*(0.6+0.4*sin(2*PI*8*t))*min(1,(t-9.8)/1.5)':$A" \
 -f lavfi -i "aevalsrc='between(t,17.2,21.7)*(0.13*sin(2*PI*(st(1,mod(floor(t*3),8))*0+$BOUNCE)/2*t)*exp(-9*mod(t,0.3333)) + 0.04*sin(2*PI*(st(1,mod(floor(t*3),8))*0+$BOUNCE)*t)*exp(-14*mod(t,0.3333))) + between(t,14.6,16.2)*0.5*sin(2*PI*60*t)*exp(-7*mod(t-14.6,0.17))':$A" \
 -f lavfi -i "aevalsrc='between(t,23.0,29.2)*(0.45*sin(2*PI*55*t)*exp(-10*mod(t,0.19)) + 0.05*(sin(2*PI*420*t)+0.5*sin(2*PI*840*t))*(0.6+0.4*sin(2*PI*6*t))*min(1,(t-23)/1.5))':$A" \
 -f lavfi -i "aevalsrc='between(t,33.6,42.7)*min(1,(t-33.6)/0.8)*(0.06*sin(2*PI*(st(0,mod(floor(t/0.45),8))*0+$MEL)*t)*exp(-4*mod(t,0.45)) + 0.022*(sin(2*PI*261.63*t)+0.8*sin(2*PI*329.63*t)+0.6*sin(2*PI*392*t))) + 0.12*sin(2*PI*1568*t)*gte(t,38.6)*exp(-5*max(0,t-38.6)) + 0.16*(sin(2*PI*587.33*t)*between(t,41.3,41.45)+sin(2*PI*392*t)*between(t,41.45,41.7))*(1-0.5*mod(t,0.15)/0.15)':$A" \
 -f lavfi -i "aevalsrc='between(t,42.8,58.9)*min(1,(t-42.8)/0.5)*(0.55*sin(2*PI*52*t)*exp(-18*mod(t,0.5)) + 0.08*(sin(2*PI*(st(2,mod(floor((t-42.8)/1),4))*0+$BASS)*t)+0.4*sin(4*PI*ld(2)*t))*exp(-3*mod(t,0.25)) + 0.04*sin(2*PI*(st(0,mod(floor(t/0.25),8))*0+$MEL)*t)*exp(-9*mod(t,0.25))*gt(t,46.8)) + 0.05*(sin(2*PI*523.25*t)+sin(2*PI*659.25*t)+sin(2*PI*783.99*t)+sin(2*PI*1046.5*t))*gte(t,54.0)*exp(-1.5*max(0,t-54))*lt(t,58.9)':$A" \
 -f lavfi -i "aevalsrc='between(t,59.0,63.7)*min(1,(t-59)/0.6)*(0.07*sin(2*PI*(st(0,mod(floor(t/0.7),8))*0+$MEL)*t)*exp(-3*mod(t,0.7)) + 0.02*(sin(2*PI*174.61*t)+sin(2*PI*220*t))) + between(t,63.8,67.8)*min(1,(t-63.8)/0.5)*0.035*(sin(2*PI*196*t)+0.8*sin(2*PI*246.94*t)+0.7*sin(2*PI*293.66*t)+0.4*sin(2*PI*392*t)) + between(t,67.8,69.5)*0.05*(sin(2*PI*220*t)+sin(2*PI*277.18*t)+sin(2*PI*329.63*t))*(t-67.8)/1.7 + 0.06*(sin(2*PI*523.25*t)+sin(2*PI*659.25*t)+sin(2*PI*783.99*t))*gte(t,69.5)*exp(-1.2*max(0,t-69.5))*lt(t,72.1)':$A" \
 -f lavfi -i "aevalsrc='$BAND*min(1,(t-76)/0.3)*(st(4,mod(floor((t-76)/0.75),4))*0+st(5,$ROOT)*0+0.07*($SQ+0.8*$SQ5)*(0.45+0.55*exp(-9*mod(t-76,0.1875))) + 0.7*sin(2*PI*52*t)*exp(-22*mod(t-76,0.375)))':$A" \
 -f lavfi -i "aevalsrc='between(t,88.6,98.8)*min(1,(t-88.6)/1.2)*min(1,(98.8-t)/0.5)*(0.07*sin(2*PI*(st(3,mod(floor(t*1.6),6))*0+$SAD)*t)*exp(-3*mod(t,0.625)) + 0.022*(sin(2*PI*110*t)+0.7*sin(2*PI*164.81*t))) + gte(t,98.8)*min(1,(t-98.8)/1.5)*(0.07*exp(-5*mod(t,0.5))*sin(2*PI*(st(0,mod(floor(t/0.5),8))*0+$MEL)*t) + 0.03*(sin(2*PI*130.81*t)+0.8*sin(2*PI*164.81*t)+0.7*sin(2*PI*196*t)))':$A" \
 -f lavfi -i "aevalsrc='0.85*sin(2*PI*50*t)*(gte(t,0.25)*exp(-3.5*(t-0.25))+gte(t,14.7)*exp(-3*max(0,t-14.7))+gte(t,29.3)*exp(-2.5*max(0,t-29.3))+gte(t,69.5)*exp(-4*max(0,t-69.5))+gte(t,72.4)*exp(-3*max(0,t-72.4))+gte(t,95.0)*exp(-4*max(0,t-95.0))+gte(t,96.6)*exp(-4*max(0,t-96.6)))':$A" \
 -f lavfi -i "aevalsrc='0.16*sin(2*PI*700*t+20*mod(t,0.15))*(between(t,100.5,100.62)*exp(-30*max(0,t-100.5))+between(t,102.7,102.82)*exp(-30*max(0,t-102.7))+between(t,105.1,105.22)*exp(-30*max(0,t-105.1)))':$A" \
 -f lavfi -i "aevalsrc='0.012*sgn(sin(2*PI*210*t+5*sin(2*PI*3*t)))*(0.5+0.5*sin(2*PI*0.7*t))*(between(t,0,42.15)*1+between(t,42.15,94.0)*0.65)':$A" \
 -f lavfi -i "anoisesrc=d=$D:c=white:a=0.5" \
 -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.6:seed=9" \
 -f lavfi -i "anoisesrc=d=$D:c=brown:a=1:seed=4" \
 -f lavfi -i "anoisesrc=d=$D:c=white:a=0.5:seed=3" \
 -filter_complex "[0]aresample=44100,apad=whole_dur=$D,atrim=0:$D,volume=1.5,highpass=f=70,acompressor=threshold=0.2:ratio=3[vo];\
[1]aresample=44100,asetrate=44100*1.07,aresample=44100,vibrato=f=6.5:d=0.8,tremolo=f=9:d=0.25,aecho=0.8:0.6:70|140:0.35|0.22,volume=1.7,adelay=80200|80200,apad=whole_dur=$D,atrim=0:$D[ash];\
[13]bandpass=f=900:width_type=o:w=2,volume='if(between(t,72.2,94.5),(0.25+0.45*between(t,79,88.6)+0.4*between(t,86,88.6))*if(gt(t,88.6),0.5,1)*min(1,(t-72.2)*2),0)*(0.75+0.25*sin(2*PI*1.3*t))':eval=frame[crowd];\
[14]asplit=2[b1][b2];[b1]highpass=f=400,lowpass=f=2500,volume='if(between(t,14.5,15.6),0.9*exp(-2*(t-14.5)),0)+if(between(t,46.5,47.0),0.5*sin(PI*(t-46.5)/0.5),0)+if(between(t,49.7,50.2),0.5*sin(PI*(t-49.7)/0.5),0)+if(between(t,53.3,53.8),0.5*sin(PI*(t-53.3)/0.5),0)+if(between(t,67.8,68.4),0.6*sin(PI*(t-67.8)/0.6),0)+if(between(t,21.6,22.0)+between(t,42.6,43.0)+between(t,71.9,72.3),0.4,0)':eval=frame[whoosh];\
[b2]lowpass=f=500,volume='if(between(t,29.3,33.4),0.7*(0.4+0.6*pow(abs(sin(PI*2.2*(t-29.3))),4)),0)+if(between(t,14.6,16.0),1.4*exp(-2.5*(t-14.6)),0)+if(between(t,23,29.2),0.25*(0.5+0.5*sin(2*PI*5.3*t)),0)':eval=frame[rumble];\
[15]asplit=2[w1][w2];[w1]highpass=f=3000,volume='if(between(t,76,94.6)*lt(mod(t-76,0.75),0.12)*gte(mod(t-76,0.75),0.375-0.375),0,0)+if(between(t,76,94.6),0.28*exp(-18*mod(t-76+0.375,0.75))*if(gt(t,88.6),0.35,1),0)':eval=frame[snare];\
[w2]bandpass=f=2500:width_type=o:w=2,volume='if(between(t,35.6,37.6),0.5*pow(abs(sin(PI*3*(t-35.6))),8),0)+if(between(t,46.75,46.85)+between(t,49.95,50.05)+between(t,53.55,53.65),1.2,0)':eval=frame[sniff];\
[12]bandpass=f=4000:width_type=o:w=1,volume='if(between(t,23.2,29.2),0.12*(0.5+0.5*sin(2*PI*11*t)),0)':eval=frame[rattle];\
[2][3][4][5][6][7][8][9][10][11][crowd][whoosh][rumble][snare][sniff][rattle]amix=inputs=16:normalize=0,lowpass=f=9500,volume=0.45[mus];\
[mus][vo][ash]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.9:level=false,afade=t=out:st=108.3:d=1.2[a]" \
 -map "[a]" -ac 2 -ar 44100 -c:a aac -b:a 192k build/day07_audio.m4a
echo built build/day07_audio.m4a
