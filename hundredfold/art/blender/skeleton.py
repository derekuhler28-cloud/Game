from kit import *
import weapons as W
random.seed(5)
def skeleton():
    bone=mat("bone","d8cbaa",.75,0,.35,16,.45); dark=mat("dark","15100d",.9); rust=mat("rust","7b4a30",.8,.55,.5,18,.6); cloth=mat("rag","5a3437",.95,0,.35,20,.5); glow=mat("soul","8fe6ff",.3,emit=14); strap=W.LEA()
    def long(n,a,b,r,k=1.75):
        a,b=V(a),V(b); L=b-a; tube(n,[a-L*.02,a+L*.04,a+L*.14,a+L*.5,a+L*.86,a+L*.96,b+L*.02],[r*1.2,r*k,r*1.05,r*.82,r*1.05,r*k,r*1.2],bone,10)
    # skull, leaning forward
    b4=names(); sk=stack("skull",[(1.535,.042,.036,-.072),(1.555,.058,.058,-.05),(1.60,.078,.088,-.022),(1.645,.094,.112,0),(1.70,.106,.126,.01),(1.755,.1,.12,.014),(1.80,.07,.085,.016),(1.818,.03,.04,.016)],bone,18,1)
    C=[ball("c",(s*.041,-.115,1.655),(.031,.05,.03),dark,16,(0,0,s*.25)) for s in(-1,1)]+[tube("c",[(0,-.14,1.622),(0,-.10,1.575)],[(.008,.04),(.02,.04)],dark,8)]
    cut(sk,C,dark)
    for s in(-1,1):
        ball("soul_eye",(s*.041,-.082,1.652),.0115,glow); tube("cheek",[(s*.05,-.095,1.60),(s*.088,-.062,1.612),(s*.1,.0,1.63)],[.013,.014,.009],bone,8)
        tube("browbone",[(s*.008,-.119,1.682),(s*.042,-.119,1.698),(s*.085,-.083,1.69)],[.009,.013,.008],bone,8)
        tube("jaw",[(s*.09,.012,1.60),(s*.085,-.005,1.535),(s*.055,-.075,1.495),(0,-.108,1.488)],[(.009,.014),(.012,.018),(.014,.016),(.016,.016)],bone,8)
    for i in range(7):
        x=(i-3)*.0135; y=-.108+abs(i-3)**2*.0035; ball("tooth",(x,y,1.537),(.0062,.006,.014),bone,8); ball("tooth",(x,y,1.512),(.006,.006,.012),bone,8)
    head=group("head",newobjs(b4)); head.matrix_world=Matrix.Translation((0,-.05,-.03))@Matrix.Translation((0,0,1.55))@Matrix.Rotation(math.radians(9),4,"X")@Matrix.Rotation(math.radians(-7),4,"Y")@Matrix.Translation((0,0,-1.55))
    # spine
    for i in range(15):
        t=i/14; z=.94+t*.56; y=.045+.03*math.sin(t*3.0)-.07*t*t*1.2
        tube("vert",[(0,y,z-.014),(0,y,z),(0,y,z+.014)],[.029-.007*t,.024-.006*t,.029-.007*t],bone,8,up=(0,1,0)); tube("spur",[(0,y+.01,z),(0,y+.055,z-.014)],[.009,.004],bone,6,sub=0)
    # ribs
    for i in range(7):
        z=1.395-i*.047; w=[.098,.125,.142,.148,.146,.136,.118][i]; d=[.085,.1,.112,.118,.115,.105,.085][i]; stop=2.75 if i<5 else 2.0
        for s in(-1,1):
            P=[(s*w*math.sin(a),.05-d*.55+d*1.0*math.cos(a)-.02,z-.055*a/2.75+.012*math.sin(a)) for a in[stop*j/7 for j in range(8)]]
            tube("rib",P,[(.0085,.0125)]*7+[(.006,.008)],bone,6,up=(0,0,1))
    tube("sternum",[(0,-.085,1.36),(0,-.098,1.27),(0,-.092,1.16)],[(.022,.01),(.018,.009),(.01,.007)],bone,8)
    # pelvis
    for s in(-1,1):
        tube("pelvis",[(s*.02,.05,.955),(s*.08,.045,.985),(s*.125,.005,.985),(s*.115,-.045,.93)],[(.03,.018),(.045,.016),(.04,.016),(.015,.012)],bone,10,up=(0,1,0)); tube("pubis",[(s*.1,.0,.90),(s*.055,-.045,.865),(0,-.055,.875)],[.021,.016,.014],bone,8)
        tube("collar",[(s*.015,-.07,1.41),(s*.08,-.075,1.425),(s*.165,-.01,1.42)],[.011,.01,.013],bone,8); tube("scapula",[(s*.15,.05,1.42),(s*.1,.085,1.35),(s*.075,.085,1.24)],[(.03,.009),(.045,.008),(.008,.006)],bone,8,up=(0,1,0))
    # legs: a staggering stance
    for s,k,a in((1,(.125,-.10,.50),(.14,.0,.10)),(-1,(-.13,.0,.50),(-.16,.13,.10))):
        long("femur",(s*.1,-.0,.90),k,.0225); ball("kneecap",(k[0],k[1]-.032,k[2]),(.022,.014,.026),bone,10); long("tibia",(k[0]-s*.008,k[1],k[2]-.02),a,.0185); long("fibula",(k[0]+s*.026,k[1]+.01,k[2]-.05),(a[0]+s*.02,a[1]+.005,a[2]),.008)
        ball("heel",(a[0],a[1]+.035,.035),(.025,.04,.032),bone,10)
        for j in range(5): tube("toe",[(a[0]+(j-2)*.010,a[1]-.01,.075),(a[0]+(j-2)*.017+s*.008,a[1]-.08,.034),(a[0]+(j-2)*.021+s*.014,a[1]-.155,.012)],[.012,.0095,.006],bone,6)
    # arms
    def hand(c,dirv,s,curl):
        c=V(c); d=V(dirv).normalized(); side=V((s*.2,-1,.1)); side=(side-d*side.dot(d)).normalized(); n=d.cross(side).normalized()
        for j in range(4):
            o=side*(j-1.5)*.017; tube("finger",[c+o*.5,c+o+d*.055,c+o*1.15+d*.09+n*curl*.35,c+o*1.1+d*.10+n*curl],[.0085,.0075,.0068,.004],bone,6)
        tube("thumb",[c+side*.012,c+side*.045+d*.02,c+side*.04+d*.05+n*curl*.8],[.009,.008,.004],bone,6)
    long("humerus",(.185,.0,1.41),(.27,.05,1.14),.018); long("radius",(.275,.045,1.125),(.30,-.16,.98),.0115); long("ulna",(.262,.055,1.115),(.28,-.155,.965),.0095); hand((.295,-.175,.972),(.0,-1,-.15),1,-.045)
    long("humerus",(-.185,.0,1.41),(-.29,-.03,1.17),.018); long("radius",(-.295,-.035,1.155),(-.33,-.26,1.22),.0115); long("ulna",(-.28,-.035,1.145),(-.312,-.258,1.205),.0095); hand((-.325,-.275,1.215),(-.05,-1,.1),-1,.05)
    # worn gear
    pad=ball("pauldron",(.2,.01,1.435),(.095,.095,.07),rust,18,(0,.45,0)); tube("rim",[(.2+.1*math.cos(a)*.93,.01+.1*math.sin(a),1.41-.045*math.cos(a)) for a in[2*math.pi*i/14 for i in range(15)]],[.009]*15,rust,6)
    tube("strap",[(.16,-.07,1.44),(.02,-.112,1.31),(-.11,-.095,1.17),(-.13,.0,1.10)],[(.02,.005)]*4,strap,8,up=(0,-1,.2))
    tube("belt",[(.137*math.cos(a),.0+.095*math.sin(a),.985+.012*math.cos(a)) for a in[2*math.pi*i/20 for i in range(21)]],[(.009,.022)]*21,strap,8,up=(0,0,1)); box("buckle",(0,-.1,.985),(.05,.014,.05),rust,.006)
    for i in range(12):
        a=2*math.pi*i/12+.15; L=random.uniform(.2,.36); x,y=.14*math.cos(a),.098*math.sin(a); 
        tube("rag",[(x,y,.975),(x*1.22,y*1.25,.975-L*.5),(x*1.3+random.uniform(-.02,.02),y*1.4,.975-L)],[(.047,.006),(.04,.005),(.006,.003)],cloth,8,up=(x,y,0))
    b4=names(); m=W.STEEL; W.blade("blade",.7,.06,.013,rust); tube("guard",[(-.08,0,0),(.08,0,0)],[.013,.013],rust,8); W.grip(.13,.0135,strap,-.01); ball("pommel",(0,0,-.155),.02,rust)
    group("rusty_sword",newobjs(b4),Matrix.Translation((-.345,-.325,1.215))@Matrix.Rotation(math.radians(14),4,"Y")@Matrix.Rotation(math.radians(28),4,"X")@Matrix.Rotation(math.radians(80),4,"Z")@Matrix.Translation((0,0,.07)))
if __name__=="__main__":
    reset(); skeleton(); print("TRIS",tris()); export("skeleton_draft"); studio("5f6675")
    for n,az in(("a",-28),("b",0),("c",-90),("d",160)): shoot(f"{ART}/previews/_skeleton_{n}.png",(0,-.05,.93),6.1,az,6,82,(600,774))
