from kit import *
def blade(name,L,w,t,m,tip=.18,z0=0,edge=None,curve=0):
    """Diamond cross-section blade pointing up +Z, with a fuller."""
    R=[]
    for z,k in((0,1),(.05,1.0),(.5,.93),(1-tip,.86),(1-tip*.4,.55),(1,.02)):
        W=w*k/2;T=t*max(k,.15)/2; x=curve*z*z
        R.append([V((x+a*W,b*T,z0+z*L)) for a,b in((-1,0),(-.55,.75),(-.18,.8),(-.12,.35),(.12,.35),(.18,.8),(.55,.75),(1,0),(.55,-.75),(.18,-.8),(.12,-.35),(-.12,-.35),(-.18,-.8),(-.55,-.75))])
    o=rings(name,R,m,0); 
    for p in o.data.polygons: p.use_smooth=False
    return o
def grip(L,r,m,z0,wraps=9):
    o=[tube("grip",[(0,0,z0-L),(0,0,z0-L*.5),(0,0,z0)],[r*.9,r*1.1,r],m,10)]
    for i in range(wraps):
        z=z0-L*(i+.5)/wraps; o.append(tube("wrap",[(0,0,z-L*.022),(0,0,z+L*.022)],[r*1.16,r*1.16],m,10))
    return o
STEEL=lambda:mat("steel","b4bcc4",.28,1,.12,14,.05,(1,1,.2)); BRASS=lambda:mat("brass","c0913f",.35,1,.2,18,.08)
LEA=lambda:mat("leather_dark","4d3020",.75,0,.3,30,.25); IRON=lambda:mat("iron","62676c",.5,1,.3,16,.25)
def wakers_blade():
    b=names(); blade("blade",.78,.058,.013,STEEL())
    tube("guard",[(-.115,0,.022),(-.07,0,.0),(0,0,-.005),(.07,0,.0),(.115,0,.022)],[(.012,.013),(.013,.013),(.02,.019),(.013,.013),(.012,.013)],BRASS(),10)
    for s in(-1,1): ball("guard_end",(s*.118,0,.024),.017,BRASS())
    grip(.135,.0145,LEA(),-.01); ball("pommel",(0,0,-.168),(.026,.018,.026),BRASS()); ball("gem",(0,-.017,-.168),(.011,.006,.011),mat("gem_blue","3d8fd1",.1,0,.1,5,0))
    ball("gem",(0,-.018,-.003),(.012,.006,.012),mat("gem_blue","3d8fd1",.1,0,.1,5,0)); return newobjs(b)
def millers_regret():
    b=names(); blade("blade",1.12,.155,.026,mat("old_steel","99a0a3",.42,1,.25,10,.18,(1,1,.3)),tip=.12)
    # millstone guard
    st=mat("millstone","8d8578",.95,0,.3,22,.6)
    tube("stone",[(0,-.045,-.03),(0,-.03,-.03),(0,.03,-.03),(0,.045,-.03)],[.085,.1,.1,.085],st,18,up=(0,0,1))
    for s in(-1,1): tube("hub",[(0,s*.044,-.03),(0,s*.06,-.03)],[.034,.028],IRON(),12,up=(0,0,1))
    for i in range(8):
        a=i*math.pi/4; tube("groove",[(math.cos(a)*.04,-.046,-.03+math.sin(a)*.04),(math.cos(a)*.085,-.046,-.03+math.sin(a)*.085)],[.004,.004],mat("groove","4b463e",1),6)
    grip(.31,.019,LEA(),-.11,15); tube("pommel",[(0,0,-.415),(0,0,-.43),(0,0,-.465),(0,0,-.48)],[.026,.038,.038,.026],IRON(),8); return newobjs(b)
def voltgrass():
    b=names(); green=mat("volt_steel","6fae9c",.25,.85,.2,12,.05,(1,1,.3)); glow=mat("volt_glow","9ff7ff",.2,emit=6); vine=mat("vine","3f6b3a",.6,0,.3,20,.2)
    blade("blade",.8,.052,.013,green,tip=.3,curve=.07)
    z=[(.0,.03),(.012,.13),(-.010,.21),(.018,.30),(-.002,.38),(.03,.47),(.018,.55),(.05,.66)]
    for y in(-.0075,.0075): tube("bolt",[(x,y,q) for x,q in z],[.0045]*7+[.001],glow,6,sub=0)
    for i,(s,h) in enumerate(((-1,.0),(1,.0),(-1,.03),(1,.035))):
        tube("leaf",[(0,0,-.005),(s*.05,0,h+.0),(s*.1,0,h+.03),(s*(.13-.02*(i>1)),0,h+.085)],[(.012,.009),(.02,.007),(.015,.005),(.002,.002)],vine,8,up=(0,1,0))
    grip(.14,.014,LEA(),-.01); ball("orb",(0,0,-.175),.022,glow)
    for a in range(4):
        t=a*math.pi/2; tube("claw",[(0,0,-.145),(math.cos(t)*.026,math.sin(t)*.026,-.165),(math.cos(t)*.014,math.sin(t)*.014,-.2)],[.007,.006,.002],vine,6)
    return newobjs(b)
def hunters_bow():
    b=names(); wood=mat("bow_wood","8a5a33",.55,0,.3,8,.2,(1,1,.15)); st=mat("string","e8e0cc",.8)
    P=[]
    for i in range(17):
        t=i/8-1; P.append((0,.19*(abs(t)**2)-.02-.10*max(0,abs(t)-.82)*3.2,t*.62))
    tube("bow",P,[(.011+.011*(1-abs(i/8-1)),.008+.012*(1-abs(i/8-1))) for i in range(17)],wood,10,up=(0,1,0))
    tube("grip",[(0,-.021,-.06),(0,-.022,0),(0,-.021,.06)],[.027,.029,.027],LEA(),12)
    for s in(-1,1): tube("bind",[(0,.012,s*.3),(0,.024,s*.33)],[.02,.0195],mat("binding","b0413a",.8),10)
    a=P[1];c=P[-2]; tube("string",[a,(0,a[1],0),c],[.0022]*3,st,6,sub=0); return newobjs(b)
if __name__=="__main__":
    reset(); studio("7c8288"); X=[]
    for i,(f,x,z) in enumerate(((wakers_blade,-.62,.42),(voltgrass,-.2,.44),(millers_regret,.27,.72),(hunters_bow,.75,.78))):
        o=group(f.__name__,f(),Matrix.Translation((x,0,z))@Matrix.Rotation(math.radians(90 if f is hunters_bow else 0),4,"Z")@Matrix.Rotation(math.radians(0),4,"X"))
    print("TRIS",tris()); bpy.context.view_layer.update(); export("weapons_draft")
    shoot(f"{ART}/previews/_weapons.png",(.05,0,.92),5.0,-6,5,72,(900,796),32)
