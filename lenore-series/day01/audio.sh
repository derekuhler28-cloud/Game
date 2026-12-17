D=30
MEL="if(eq(n,0),659.25,if(eq(n,1),523.25,if(eq(n,2),440,if(eq(n,3),523.25,if(eq(n,4),587.33,if(eq(n,5),493.88,if(eq(n,6),392,493.88)))))))"
ffmpeg -loglevel error -y \
 -f lavfi -i "anoisesrc=d=$D:c=pink:a=0.5" \
 -f lavfi -i "aevalsrc='0.05*if(lt(t,16),sin(2*PI*110*t)+0.7*sin(2*PI*130.81*t)+0.6*sin(2*PI*164.81*t),sin(2*PI*87.31*t)+0.7*sin(2*PI*110*t)+0.6*sin(2*PI*130.81*t))*(0.65+0.35*sin(2*PI*0.25*t))*min(1,t/2)':s=44100:d=$D" \
 -f lavfi -i "aevalsrc='gte(t,3)*0.13*exp(-5*mod(t,0.5))*sin(2*PI*(st(0,mod(floor(t/0.5),8))*0+$(echo $MEL | sed 's/n/ld(0)/g'))*t)':s=44100:d=$D" \
 -f lavfi -i "aevalsrc='0.22*sin(2*PI*170*t)*gt(sin(2*PI*28*t),0)*(between(t,11.7,11.95)+between(t,12.5,12.75)+between(t,13.3,13.55)+between(t,14.1,14.35))':s=44100:d=$D" \
 -f lavfi -i "aevalsrc='0.7*sin(2*PI*50*t)*(gte(t,0.05)*exp(-4*(t-0.05))+gte(t,19.6)*exp(-4*(t-19.6)))':s=44100:d=$D" \
 -f lavfi -i "aevalsrc='0.18*sin(2*PI*(700+400*mod(t-24,0.3))*t)*(between(t,24,24.12)*exp(-30*(t-24))+between(t,24.3,24.42)*exp(-30*(t-24.3))+between(t,24.6,24.72)*exp(-30*(t-24.6))+between(t,24.9,25.02)*exp(-30*(t-24.9)))':s=44100:d=$D" \
 -f lavfi -i "anoisesrc=d=$D:c=brown:a=1" \
 -filter_complex "\
[0]lowpass=f=2200,highpass=f=300,volume=0.10[rain];\
[1]lowpass=f=900[pad];\
[2]aecho=0.8:0.7:180:0.35[mel];\
[6]lowpass=f=180,volume='if(between(t,16.3,20),1.6*exp(-1.1*(t-16.3)),0)':eval=frame[thunder];\
[rain][pad][mel][3][4][5][thunder]amix=inputs=7:normalize=0,alimiter=limit=0.9,afade=t=out:st=28.5:d=1.5[a]" \
 -map "[a]" -ac 2 -ar 44100 -c:a aac -b:a 192k audio.m4a && echo ok
