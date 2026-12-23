"""Shared modelling and rendering helpers for Hundredfold art. Runs with Blender's Python (bpy)."""
import bpy, math, os, random, sys
from mathutils import Vector as V, Matrix
ART=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),".."))
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def hexc(h):
    c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)
_m={}
def mat(name,col,rough=.7,metal=0,var=.25,scale=9,bump=.15,stretch=(1,1,1),emit=0,sheen=0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links
    b=n["Principled BSDF"]; c=hexc(col); b.inputs["Roughness"].default_value=rough; b.inputs["Metallic"].default_value=metal
    m.diffuse_color=(*c,1)
    if sheen: b.inputs["Sheen Weight"].default_value=sheen
    if emit:
        b.inputs["Base Color"].default_value=(*c,1); b.inputs["Emission Color"].default_value=(*c,1); b.inputs["Emission Strength"].default_value=emit; return m
    tc=n.new("ShaderNodeTexCoord"); mp=n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value=stretch
    nz=n.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value=scale; nz.inputs["Detail"].default_value=5
    r=n.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[1].position=.7
    r.color_ramp.elements[0].color=(*[x*(1-var) for x in c],1); r.color_ramp.elements[1].color=(*[min(1,x*(1+var*.8)) for x in c],1)
    bp=n.new("ShaderNodeBump"); bp.inputs["Strength"].default_value=bump; bp.inputs["Distance"].default_value=.02
    l.new(tc.outputs["Object"],mp.inputs[0]); l.new(mp.outputs[0],nz.inputs["Vector"]); l.new(nz.outputs[0],r.inputs[0]); l.new(r.outputs[0],b.inputs["Base Color"])
    l.new(nz.outputs[0],bp.inputs["Height"]); l.new(bp.outputs[0],b.inputs["Normal"]); return m
def mesh(name,vs,fs,m,sub=0,smooth=True,bevel=0):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs],[],fs); me.validate(); me.update()
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    for p in me.polygons: p.use_smooth=smooth
    if bevel:
        b=o.modifiers.new("b","BEVEL"); b.width=bevel; b.segments=2; b.limit_method="ANGLE"
    if sub:
        s=o.modifiers.new("s","SUBSURF"); s.levels=s.render_levels=sub
    return o
def rings(name,R,m,sub=1,cap=True):
    """R: list of rings, each a list of the same number of points."""
    k=len(R[0]); vs=[p for r in R for p in r]; fs=[]
    for i in range(len(R)-1):
        for j in range(k): fs.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
    if cap:
        fs.append(tuple(reversed(range(k)))); fs.append(tuple((len(R)-1)*k+j for j in range(k)))
    return mesh(name,vs,fs,m,sub)
def ell(c,a,b,ra,rb,k,p=2.0,ph=0):
    out=[]
    for j in range(k):
        t=2*math.pi*j/k+ph; x,y=math.cos(t),math.sin(t); f=lambda q:math.copysign(abs(q)**(2/p),q)
        out.append(V(c)+V(a)*ra*f(x)+V(b)*rb*f(y))
    return out
def stack(name,L,m,k=16,sub=1,p=2.0,x=0,cap=True):
    """Horizontal slices: (z, rx, ry, y offset)."""
    return rings(name,[ell((x,l[3] if len(l)>3 else 0,l[0]),(1,0,0),(0,1,0),l[1],l[2],k,p) for l in L],m,sub,cap)
def tube(name,P,r,m,k=10,up=(0,-1,0),sub=1,p=2.0,cap=True):
    """Tapered tube through points. r: list of radius or (side, up)."""
    P=[V(q) for q in P]; R=[]
    for i,q in enumerate(P):
        t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized(); u=V(up(q) if callable(up) else up)
        if abs(t.dot(u.normalized()))>.97: u=V((1,.1,.1))
        s=t.cross(u).normalized(); u=s.cross(t).normalized(); a=r[i]; a=a if isinstance(a,tuple) else (a,a)
        R.append(ell(q,s,u,a[0],a[1],k,p))
    return rings(name,R,m,sub,cap)
def ball(name,c,r,m,seg=16,rot=None):
    r=r if isinstance(r,tuple) else (r,r,r); vs=[];n=seg//2
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=n,location=c); o=bpy.context.object; o.name=name; o.scale=r
    if rot: o.rotation_euler=rot
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def box(name,c,s,m,bevel=.01,rot=None):
    x,y,z=[q/2 for q in s]; o=mesh(name,[(a*x,b*y,d*z) for a in(-1,1) for b in(-1,1) for d in(-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,0,True,bevel)
    o.location=c
    if rot: o.rotation_euler=rot
    return o
def cut(o,cutters,inner=None):
    if inner: o.data.materials.append(inner)
    for c in cutters:
        b=o.modifiers.new("cut","BOOLEAN"); b.object=c; b.operation="DIFFERENCE"; b.solver="EXACT"; c.hide_render=True; c.hide_viewport=False
    bpy.context.view_layer.objects.active=o
    for md in list(o.modifiers): bpy.ops.object.modifier_apply({"object":o} if False else None,modifier=md.name) if False else None
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me
    for c in cutters: bpy.data.objects.remove(c)
    return o
def fuse(name,objs,m,voxel=.01,smooth=6,ratio=.35):
    """Melts overlapping parts into one smooth skin."""
    dg=bpy.context.evaluated_depsgraph_get(); vs=[];fs=[]
    for o in objs:
        e=o.evaluated_get(dg); me=e.to_mesh(); k=len(vs); vs+=[o.matrix_world@v.co for v in me.vertices]; fs+=[tuple(i+k for i in p.vertices) for p in me.polygons]; e.to_mesh_clear()
    for o in objs: bpy.data.objects.remove(o)
    o=mesh(name,vs,fs,m); r=o.modifiers.new("r","REMESH"); r.mode="VOXEL"; r.voxel_size=voxel; r.use_smooth_shade=True
    s=o.modifiers.new("sm","SMOOTH"); s.factor=.5; s.iterations=smooth
    d=o.modifiers.new("d","DECIMATE"); d.ratio=ratio
    return o
def pick(*pre): return [o for o in bpy.data.objects if o.name.split(".")[0] in pre]
def group(name,objs,M=None):
    e=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(e)
    for o in objs: o.parent=e
    if M: e.matrix_world=M
    return e
def newobjs(before): return [o for o in bpy.data.objects if o.name not in before and o.parent is None]
def names(): return {o.name for o in bpy.data.objects}
def tris():
    dg=bpy.context.evaluated_depsgraph_get(); t=0
    for o in bpy.data.objects:
        if o.type=="MESH" and not o.name.startswith("_"):
            e=o.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); t+=len(me.loop_triangles); e.to_mesh_clear()
    return t
def export(name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in bpy.data.objects:
        if not o.name.startswith("_") and o.type in("MESH","EMPTY"): o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f"{ART}/models/{name}.glb",use_selection=True,export_apply=True)
def studio(bg="6f7f86"):
    s=bpy.context.scene; w=bpy.data.worlds.new("w"); s.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(*hexc("b9c7d6"),1); w.node_tree.nodes["Background"].inputs[1].default_value=.45
    g=mat("_floor",bg,.95,var=.04,bump=0); vs=[];fs=[];prof=[(-6,0),(1.5,0),(2.4,.25),(2.9,.9),(3,6)]
    # round backdrop so every angle has the same background
    k=48; P=[(0.5,0),(7,0),(8.4,.4),(9.2,1.6),(9.5,12)]
    vs=[(r*math.cos(2*math.pi*j/k),r*math.sin(2*math.pi*j/k),z) for r,z in P for j in range(k)]
    fs=[(i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j) for i in range(4) for j in range(k)]
    fs.append(tuple(range(k))); mesh("_floor",vs,fs,g,0)
    s.render.engine="CYCLES"; s.cycles.device="CPU"; s.cycles.samples=24; s.cycles.use_denoising=True; s.cycles.max_bounces=5
    s.view_settings.view_transform="AgX"
    try: s.view_settings.look="AgX - Medium High Contrast"
    except Exception as e: print(e)
def shoot(path,target,dist,az,el=8,lens=70,size=(700,900),samples=None):
    s=bpy.context.scene
    for o in [o for o in bpy.data.objects if o.name.startswith("_cam") or o.name.startswith("_L")]: bpy.data.objects.remove(o)
    T=V(target); d=lambda a,e:V((math.sin(math.radians(a))*math.cos(math.radians(e)),-math.cos(math.radians(a))*math.cos(math.radians(e)),math.sin(math.radians(e))))
    aim=lambda o:setattr(o,"rotation_euler",(T-o.location).to_track_quat("-Z","Y").to_euler())
    c=bpy.data.cameras.new("_cam"); c.lens=lens; o=bpy.data.objects.new("_cam",c); bpy.context.collection.objects.link(o); o.location=T+d(az,el)*dist; aim(o); s.camera=o
    for i,(a,e,r,p,sz,col) in enumerate([(az-42,42,3,150,1.3,"fff0dc"),(az+55,18,3.2,45,2.2,"cfe0ff"),(az+165,45,3,190,1,"ffe2b8")]):
        L=bpy.data.lights.new(f"_L{i}","AREA"); L.energy=p; L.size=sz; L.color=hexc(col); q=bpy.data.objects.new(f"_L{i}",L); bpy.context.collection.objects.link(q); q.location=T+d(a,e)*r; aim(q)
    s.render.resolution_x,s.render.resolution_y=size; s.render.filepath=path
    if samples: s.cycles.samples=samples
    bpy.ops.render.render(write_still=True)
