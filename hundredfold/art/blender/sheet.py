"""Joins the separate renders into one sheet per model."""
from PIL import Image
import sys,os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","previews")
def row(names,out,h):
    I=[Image.open(f"{D}/{n}.png").convert("RGB") for n in names]; I=[i.resize((round(i.width*h/i.height),h),Image.LANCZOS) for i in I]
    s=Image.new("RGB",(sum(i.width for i in I),h)); x=0
    for i in I: s.paste(i,(x,0)); x+=i.width
    s.save(f"{D}/{out}.png")
h=int(sys.argv[1]) if len(sys.argv)>1 else 980
row([f"_player_{c}" for c in "abcd"],"player_draft",h); row([f"_skeleton_{c}" for c in "abcd"],"skeleton_draft",h)
row([f"_boar_{c}" for c in "abcd"],"boar_draft",round(h*.62)); row(["_weapons"],"weapons_draft",h); row(["_player_face"],"player_face_draft",round(h*.8))
