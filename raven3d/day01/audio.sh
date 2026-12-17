#!/bin/bash
# Builds build/day01_audio.m4a: narration (piper TTS) + synthesized score/SFX. Run from raven3d/.
set -e
D=75; VO=build/vo
# narration start times (must match VO table in index.html)
declare -A AT=([hook]=0.3 [popular]=5.2 [then]=14.6 [raven]=17.4 [goth]=23.0 [teeth]=26.9 [damien]=31.2 [was]=34.6 [dump]=36.0 [words]=40.6 [room]=45.0 [today]=52.9 [thirty]=56.0 [poll]=63.0 [cta]=70.2)
inputs=(); filt=""; i=0; labels=""
for id in hook popular then raven goth teeth damien was dump words room today thirty poll cta; do
  inputs+=(-i $VO/$id.wav); ms=$(python3 -c "print(int(${AT[$id]}*1000))")
  filt+="[$i]adelay=${ms}|${ms},apad=whole_dur=$D[v$i];"; labels+="[v$i]"; i=$((i+1))
done
filt+="${labels}amix=inputs=$i:normalize=0,volume=1.6,highpass=f=80,acompressor=threshold=0.2:ratio=3,asplit=2[vo][vo2];"
MEL_MINOR="if(eq(ld(0),0),659.25,if(eq(ld(0),1),523.25,if(eq(ld(0),2),440,if(eq(ld(0),3),523.25,if(eq(ld(0),4),587.33,if(eq(ld(0),5),493.88,if(eq(ld(0),6),392,493.88)))))))"
MEL_MAJOR="if(eq(ld(0),0),523.25,if(eq(ld(0),1),659.25,if(eq(ld(0),2),783.99,if(eq(ld(0),3),659.25,if(eq(ld(0),4),698.46,if(eq(ld(0),5),880,if(eq(ld(0),6),783.99,659.25)))))))"
A="s=44100:d=$D"
ffmpeg -loglevel error -y "${inputs[@]}" \
 -f lavfi -i "aevalsrc='between(t,5.0,14.4)*(0.09*sin(2*PI*(st(0,mod(floor(t*4),4))*0+if(eq(ld(0),0),261.63,if(eq(ld(0),1),329.63,if(eq(ld(0),2),392,523.25))))*t)*exp(-6*mod(t,0.25)) + 0.5*sin(2*PI*55*mod(t,0.5)*(1+3*exp(-30*mod(t,0.5))))*exp(-9*mod(t,0.5)) + 0.04*sin(2*PI*130.81*t))':$A" \
 -f lavfi -i "aevalsrc='between(t,14.4,44.5)*0.035*(sin(2*PI*55*t)+sin(2*PI*55.6*t)+0.6*sin(2*PI*82.4*t))':$A" \
 -f lavfi -i "aevalsrc='between(t,14.6,44.5)*0.012*sin(2*PI*(210+15*sin(2*PI*3*t))*t)*(0.5+0.5*sin(2*PI*0.7*t))*sgn(sin(2*PI*(210+15*sin(2*PI*3*t))*t))':$A" \
 -f lavfi -i "aevalsrc='(between(t,31,56)*0.10*exp(-5*mod(t,0.5))*sin(2*PI*(st(0,mod(floor(t/0.5),8))*0+$MEL_MINOR)*t)) + (gte(t,56)*0.08*exp(-5*mod(t,0.5))*sin(2*PI*(st(0,mod(floor(t/0.5),8))*0+$MEL_MAJOR)*t))':$A" \
 -f lavfi -i "aevalsrc='gte(t,56)*0.035*(sin(2*PI*130.81*t)+0.8*sin(2*PI*164.81*t)+0.7*sin(2*PI*196*t))*(0.7+0.3*sin(2*PI*0.2*t))*min(1,(t-56)/2)':$A" \
 -f lavfi -i "aevalsrc='0.22*sin(2*PI*170*t)*gt(sin(2*PI*28*t),0)*(between(t,36.9,37.15)+between(t,37.8,38.05)+between(t,38.9,39.15)+between(t,41.6,41.85))':$A" \
 -f lavfi -i "aevalsrc='0.8*sin(2*PI*50*t)*(gte(t,0.25)*exp(-3.5*(t-0.25))+gte(t,52.9)*exp(-3.5*(t-52.9))+gte(t,34.6)*exp(-6*(t-34.6))) + between(t,51.4,52.9)*0.05*sin(2*PI*(200+600*(t-51.4))*t)':$A" \
 -f lavfi -i "aevalsrc='between(t,34.55,34.85)*0.35*sin(2*PI*(900-2500*(t-34.55))*t)*sgn(sin(2*PI*37*t))':$A" \
 -f lavfi -i "aevalsrc='0.16*sin(2*PI*(700+500*mod(t,0.15))*t)*(between(t,64.9,65.02)*exp(-30*max(0,t-64.9))+between(t,67.2,67.32)*exp(-30*max(0,t-67.2))+between(t,70.2,70.32)*exp(-30*max(0,t-70.2)))':$A" \
 -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.5" \
 -f lavfi -i "anoisesrc=d=$D:c=brown:a=1" \
 -filter_complex "${filt}\
[$((i+9))]lowpass=f=2400,highpass=f=300,volume='0.12*between(t,44.5,75)':eval=frame[rain];\
[$((i+10))]asplit=2[br1][br2];[br1]lowpass=f=170,volume='if(between(t,46.9,50),1.8*exp(-1.1*(t-46.9)),0)+if(between(t,50.6,54),1.8*exp(-1.1*(t-50.6)),0)':eval=frame[thunder];\
[br2]bandpass=f=400:width_type=o:w=2,volume='0.05*between(t,0,44.5)':eval=frame[murmur];\
[$i][$((i+1))][$((i+2))][$((i+3))][$((i+4))][$((i+5))][$((i+6))][$((i+7))][$((i+8))][rain][thunder][murmur]amix=inputs=12:normalize=0,lowpass=f=9000[mus];\
[mus]volume=0.45[duck];[vo]anullsink;\
[duck][vo2]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.9:level=false,afade=t=out:st=73.5:d=1.5[a]" \
 -map "[a]" -ac 2 -ar 44100 -c:a aac -b:a 192k build/day01_audio.m4a
echo built build/day01_audio.m4a
