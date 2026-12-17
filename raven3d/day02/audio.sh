#!/bin/bash
# Builds build/day02_audio.m4a: narration (build/day02_vo.wav from narrate.py) + synthesized score/SFX. Run from raven3d/.
set -e
D=84; A="s=44100:d=$D"
MEL_MAJOR="if(eq(ld(0),0),523.25,if(eq(ld(0),1),659.25,if(eq(ld(0),2),783.99,if(eq(ld(0),3),659.25,if(eq(ld(0),4),698.46,if(eq(ld(0),5),880,if(eq(ld(0),6),783.99,659.25)))))))"
BASS="if(eq(ld(0),0),110,if(eq(ld(0),1),82.41,if(eq(ld(0),2),130.81,98)))"
SNEAK="if(eq(ld(1),0),440,if(eq(ld(1),1),0,if(eq(ld(1),2),523.25,if(eq(ld(1),3),493.88,if(eq(ld(1),4),440,if(eq(ld(1),5),0,if(eq(ld(1),6),392,415.3)))))))"
SNEAKON="(between(t,0.2,14.4)+between(t,28.6,39))"
ffmpeg -loglevel error -y -i build/day02_vo.wav \
 -f lavfi -i "aevalsrc='$SNEAKON*(0.30*sin(2*PI*(st(0,mod(floor(t*2),4))*0+$BASS)*t)*exp(-7*mod(t,0.5)) + 0.07*sin(2*PI*(st(1,mod(floor(t*4),8))*0+$SNEAK)*t)*exp(-10*mod(t,0.25)) + 0.02*sin(2*PI*7000*t)*exp(-90*mod(t+0.25,0.5)))':$A" \
 -f lavfi -i "aevalsrc='between(t,14.4,27)*0.04*(sin(2*PI*55*t)+sin(2*PI*58.3*t)+0.5*sin(2*PI*110*t))*(0.6+0.4*sin(2*PI*0.5*t))':$A" \
 -f lavfi -i "aevalsrc='between(t,45.6,60.4)*0.035*(sin(2*PI*261.63*t)+0.8*sin(2*PI*329.63*t)+0.7*sin(2*PI*392*t)+0.4*sin(2*PI*523.25*t))*min(1,(t-45.6)/1.5) + gte(t,69)*(0.075*exp(-5*mod(t,0.5))*sin(2*PI*(st(0,mod(floor(t/0.5),8))*0+$MEL_MAJOR)*t) + 0.03*(sin(2*PI*130.81*t)+0.8*sin(2*PI*164.81*t)+0.7*sin(2*PI*196*t))*min(1,(t-69)/2))':$A" \
 -f lavfi -i "aevalsrc='between(t,60.5,69)*0.04*(sin(2*PI*55*t)+sin(2*PI*55.6*t)+0.6*sin(2*PI*65.4*t))*min(1,(t-60.5)/1)':$A" \
 -f lavfi -i "aevalsrc='0.012*sgn(sin(2*PI*210*t+5*sin(2*PI*3*t)))*(0.5+0.5*sin(2*PI*0.7*t))*(lt(t,19)+between(t,27,30.5)*1.5+between(t,30.5,39)*3+gte(t,57.3))':$A" \
 -f lavfi -i "aevalsrc='between(t,15.9,17.1)*0.12*sin(2*PI*1150*t+58*sin(2*PI*6*t))*(0.5+0.5*sin(2*PI*11*t)) + 0.5*sin(2*PI*75*t)*(gte(t,16.3)*exp(-14*max(0,t-16.3))+gte(t,16.65)*exp(-14*max(0,t-16.65))+gte(t,17.0)*exp(-14*max(0,t-17.0))) + 0.07*sin(2*PI*430*t)*(gte(t,16.3)*exp(-6*max(0,t-16.3))+gte(t,16.65)*exp(-6*max(0,t-16.65)))':$A" \
 -f lavfi -i "aevalsrc='between(t,24,26.9)*0.35*sin(2*PI*80*t+10*sin(2*PI*5*t)+2.3*sin(2*PI*13*t))*abs(sin(2*PI*3.3*t))*(0.4+0.6*abs(sin(2*PI*1.7*t)))':$A" \
 -f lavfi -i "aevalsrc='0.7*sin(2*PI*110*t)*(gte(t,39)*exp(-35*max(0,t-39))+gte(t,39.3)*exp(-35*max(0,t-39.3))+gte(t,39.6)*exp(-35*max(0,t-39.6))+gte(t,41.3)*exp(-35*max(0,t-41.3))+gte(t,41.6)*exp(-35*max(0,t-41.6)))':$A" \
 -f lavfi -i "aevalsrc='0.06*(sin(2*PI*1046.5*t)*gte(t,45.6)*exp(-4*max(0,t-45.6))+sin(2*PI*1318.5*t)*gte(t,45.75)*exp(-4*max(0,t-45.75))+sin(2*PI*1568*t)*gte(t,45.9)*exp(-4*max(0,t-45.9))+sin(2*PI*2093*t)*gte(t,46.05)*exp(-4*max(0,t-46.05))) + 0.1*(sin(2*PI*1568*t)+0.6*sin(2*PI*2349.3*t))*gte(t,49.9)*exp(-3*max(0,t-49.9))':$A" \
 -f lavfi -i "aevalsrc='0.22*sin(2*PI*170*t)*gt(sin(2*PI*28*t),0)*(between(t,60.85,61.3)) + 0.04*sin(2*PI*3000*t)*exp(-120*mod(t,0.12))*between(t,10.2,13.6)':$A" \
 -f lavfi -i "aevalsrc='0.8*sin(2*PI*50*t)*(gte(t,0.25)*exp(-3.5*(t-0.25))+gte(t,64.4)*exp(-4*max(0,t-64.4))+gte(t,67.3)*exp(-3*max(0,t-67.3))+gte(t,45.5)*exp(-4*max(0,t-45.5))) + between(t,43.4,45.5)*0.04*sin(2*PI*(300*(t-43.4)+250*(t-43.4)*(t-43.4)))':$A" \
 -f lavfi -i "aevalsrc='0.16*sin(2*PI*700*t+20*mod(t,0.15))*(between(t,74.5,74.62)*exp(-30*max(0,t-74.5))+between(t,76.7,76.82)*exp(-30*max(0,t-76.7))+between(t,79.1,79.22)*exp(-30*max(0,t-79.1)))':$A" \
 -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.6" \
 -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.5:seed=7" \
 -f lavfi -i "anoisesrc=d=$D:c=brown:a=1" \
 -filter_complex "[0]apad=whole_dur=$D,atrim=0:$D,volume=1.5,highpass=f=70,acompressor=threshold=0.2:ratio=3[vo];\
[13]highpass=f=900,lowpass=f=7000,volume='if(between(t,17.2,45.4),0.22*if(lt(t,17.9),0.5+0.5*gt(sin(2*PI*20*t),0),1)*if(between(t,27,45.4),0.6,1),0)':eval=frame[water];\
[14]lowpass=f=2400,highpass=f=300,volume='0.12*between(t,60.5,84)':eval=frame[rain];\
[15]asplit=2[br1][br2];[br1]lowpass=f=170,volume='if(between(t,67.3,71),1.8*exp(-1.1*(t-67.3)),0)':eval=frame[thunder];\
[br2]highpass=f=500,lowpass=f=3000,volume='if(between(t,27.1,28.8),0.9*sin(PI*(t-27.1)/1.7),0)+if(between(t,61.4,62),0.6*sin(PI*(t-61.4)/0.6),0)+if(between(t,44.9,45.9),0.5*sin(PI*(t-44.9)),0)':eval=frame[whoosh];\
[1][2][3][4][5][6][7][8][9][10][11][12][water][rain][thunder][whoosh]amix=inputs=16:normalize=0,lowpass=f=9500,volume=0.45[mus];\
[mus][vo]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.9:level=false,afade=t=out:st=82.8:d=1.2[a]" \
 -map "[a]" -ac 2 -ar 44100 -c:a aac -b:a 192k build/day02_audio.m4a
echo built build/day02_audio.m4a
