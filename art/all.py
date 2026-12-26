import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));from lib import *
from mathutils import noise
def nodes_emit_voronoi(name,base,scale,th,ecol,es,rough=.16,metal=.0):
    m=mat(name,base,rough,metal,coat=.8);n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    v=n.new('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=scale
    no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=3;tc=n.new('ShaderNodeTexCoord');mx=n.new('ShaderNodeMix');mx.data_type='VECTOR';mx.inputs[0].default_value=.12
    l.new(tc.outputs['Object'],no.inputs['Vector']);l.new(tc.outputs['Object'],mx.inputs[4]);l.new(no.outputs['Color'],mx.inputs[5]);l.new(mx.outputs[1],v.inputs['Vector'])
    r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=0;r.inputs[2].default_value=th;r.inputs[3].default_value=es;r.inputs[4].default_value=0;l.new(v.outputs['Distance'],r.inputs[0]);b.inputs['Emission Color'].default_value=(*ecol,1);l.new(r.outputs[0],b.inputs['Emission Strength'])
    return m
def memory(q):
    S=start(int(1600*q),int(1000*q),int(24 if q<.6 else 40),'memory');random.seed(2);floor(-2.15,.1)
    g=mat('gl',(.9,.5,.95),.14,0,.93,ior=1.32)
    for sx in(-1,1):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7,radius=1);o=bpy.context.object
        for v in o.data.vertices:
            p=v.co.copy();n=p.normalized();w=noise.noise_vector(n*1.6+Vector((sx*3,0,0)))*.75;a=noise.noise((n*3.1+w)*1.35);rid=1-min(1,abs(a)*5.2);r=1-.17*rid**2
            x=n.x*1.02*r;y=n.y*1.95*r;z=n.z*1.36*r
            if z<-.55:z=-.55+(z+.55)*.45
            z+=.12*math.cos(y*1.2);x=x if x*sx>-.0 else x*.12
            v.co=(x+sx*.09,y,z)
        bpy.ops.object.shade_smooth();o.data.materials.append(g);o.rotation_euler=(0,sx*.06,0)
    hot=[mat('h%d'%i,mg(.8),.4,0,0,mg(.55+i*.1),16+i*14) for i in range(4)];b=ball((0,0,-60),1,hot[0],20);pts=[]
    while len(pts)<62:
        p=Vector((random.uniform(-.95,.95),random.uniform(-1.6,1.6),random.uniform(-.4,1.05)))
        if (p.x/.95)**2+(p.y/1.7)**2+(p.z/1.1)**2<.72 and abs(p.x)>.14: pts.append(p);r=random.choice((.028,.035,.045,.075));dup(b,p,random.choice(hot),sc=(r,r,r))
    wire=mat('w',mg(.6),.4,0,0,mg(.62),7)
    cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=.006
    for p in pts:
        for t in sorted(pts,key=lambda t:(t-p).length)[1:3]:
            s=cu.splines.new('POLY');s.points.add(1);s.points[0].co=(*p,1);s.points[1].co=(*t,1)
    o=bpy.data.objects.new('c',cu);cu.materials.append(wire);bpy.context.collection.objects.link(o)
    area((-6,-5,6),(0,0,0),3,700,mg(.6));area((6,5,5),(0,0,0),4,1300,mg(.42));area((5,-6,1),(0,0,0),2,260,mg(.8));area((0,7,2),(0,0,.4),6,700,mg(.7),1)
    cam((5.6,-4.1,1.9),(0,.05,.1),55,2.4,(.7,-.6,.4));go()
def repair(q):
    S=start(int(1600*q),int(1000*q),int(24 if q<.6 else 40),'repair');random.seed(7);floor(-1.75,.1)
    m=nodes_emit_voronoi('k',(.02,.006,.04),1.25,.03,mg(.64),5,.1,.35)
    bpy.ops.mesh.primitive_torus_add(major_radius=2,minor_radius=.62,major_segments=220,minor_segments=90,rotation=(math.radians(72),.2,.35));o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(m)
    shard=mat('s',(.03,.01,.06),.08,.4,coat=1);hot=mat('h',mg(.8),.3,0,0,mg(.8),18)
    for i in range(46):
        a=random.uniform(-.9,1.0);r=random.uniform(2.7,4.8);p=(math.cos(a)*r,random.uniform(-1.6,1.2),math.sin(a)*r*.75+random.uniform(-.2,.4))
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=random.uniform(.04,.2),location=p,rotation=(random.random()*6,random.random()*6,0));k=bpy.context.object;k.scale=(1,random.uniform(.3,.8),random.uniform(.4,1));k.data.materials.append(hot if random.random()<.22 else shard)
    area((-6,-4,6),(0,0,0),4,900,mg(.5));area((6,-2,5),(0,0,0),3,900,mg(.38));area((0,6,4),(0,0,0),8,1300,mg(.66),1.5)
    cam((.9,-9.6,1.5),(.75,0,.0),46,2.2,(0,-.8,0));go()
def router(q):
    S=start(int(1600*q),int(1000*q),int(24 if q<.6 else 40),'router');random.seed(5);floor(0,.1)
    dark=[mat('d%d'%i,tuple(v*1.3+.01 for v in mg(.2+i*.1)),.08,.3,0,coat=1) for i in range(4)];hot=[mat('h%d'%i,mg(.85),.3,0,0,mg(.68+i*.08),12+i*6) for i in range(3)];gl=mat('g',(.9,.6,.95),.03,0,1)
    b=ball((0,0,-60),1,dark[0],40)
    def lane(p0,p1,p2,n,ms,r,sp):
        for i in range(n):
            t=i/n+random.uniform(-.004,.004);p=Vector(p0)*(1-t)**2+Vector(p1)*2*t*(1-t)+Vector(p2)*t*t;d=((Vector(p1)-Vector(p0))*(1-t)+(Vector(p2)-Vector(p1))*t).normalized();s=Vector((-d.y,d.x,0));k=random.uniform(-sp,sp)
            dup(b,p+s*k+Vector((0,0,r)),random.choice(ms),sc=(r,r,r))
    for i in range(620):
        x=random.uniform(-11,-2.2);w=.35+(-2.2-x)*.42;dup(b,(x,random.uniform(-w,w),random.choice((.17,.17,.17,.45))),random.choice(hot) if random.random()<.09 else random.choice(dark),sc=(.17,)*3)
    for y in(-3.4,-1.1,1.4): lane((-1.6,0,0),(1.5,y*.1,0),(9,y,0),120,dark,.17,.26)
    lane((-1.6,0,0),(.2,2.6,0),(2.7,3.5,1.1),26,hot,.17,.07);lane((2.7,3.5,1.1),(5.6,4.2,.6),(9.5,2.9,0),24,hot,.17,.07)
    for x,y,z,r,rot in((-1.9,0,.1,.95,0),(2.7,3.5,1.1,1.05,.35)):
        bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.085,major_segments=96,minor_segments=24,location=(x,y,z),rotation=(0,math.pi/2,rot));o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(hot[1] if y else gl)
    area((-7,-7,8),(0,0,0),6,1300,mg(.52));area((9,8,7),(0,0,0),5,1500,mg(.36));area((0,13,4),(0,0,0),14,900,mg(.7),1.5)
    cam((-5.2,-8.6,5.0),(.9,1.0,.1),40,1.8,(-.9,.2,.3));go()
def small(n,q,f,c,lights=1):
    start(int(960*q),int(720*q),int(20 if q<.6 else 40),n);random.seed(3);f()
    area((-6,-5,7),(0,0,0),4,800*lights,mg(.58));area((7,5,6),(0,0,0),4,1100*lights,mg(.38));area((0,9,4),(0,0,.5),9,800*lights,mg(.7),1.2);cam(*c);go()
def assistant():
    floor(0,.1);g=mat('g',(.85,.55,.95),.05,0,.95);h=mat('h',mg(.8),.3,0,0,mg(.78),9)
    for i in range(-3,4):
        for j in range(-3,4):
            x=i*1.02+(j%2)*.51;y=j*.89;ht=max(.25,2.5-math.hypot(x,y)*.62+random.uniform(-.4,.4));bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=.55,depth=ht,location=(x,y,ht/2));o=bpy.context.object;k=o.modifiers.new('b','BEVEL');k.width=.05;k.segments=3;bpy.ops.object.shade_smooth();o.data.materials.append(h if (i,j)in((0,0),(1,-2),(-2,1)) else g)
def copilot():
    floor(-2.2,.12);st=mat('s',(.32,.2,.4),.22,1);h=mat('h',mg(.8),.3,.2,0,mg(.78),7)
    def gear(x,z,r,n,m,rot,y=0):
        bpy.ops.mesh.primitive_torus_add(major_radius=r*.78,minor_radius=r*.2,major_segments=90,minor_segments=24,location=(x,y,z),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=(1,1,1.1);bpy.ops.object.shade_smooth();o.data.materials.append(m);ball((x,y,z),r*.2,m)
        for k in range(n): a=k/n*math.tau+rot;cube((x+math.cos(a)*r,y,z+math.sin(a)*r),(r*.26,.42,math.tau*r/n*.48),m,.04,(0,-a,0))
        for k in range(5): a=k/5*math.tau+rot;cube((x+math.cos(a)*r*.42,y,z+math.sin(a)*r*.42),(r*.6,.2,r*.1),m,.02,(0,-a,0))
    gear(-1.25,.35,1.75,20,st,0);gear(1.05,-.55,.72,8,h,.2);gear(2.65,.75,1.35,16,st,.1)
def briefing():
    floor(0,.1);g=mat('g',(.9,.6,.95),.08,0,.9);h=mat('h',mg(.82),.3,0,0,mg(.8),7);ln=mat('l',(.05,.0,.05),.4)
    for i in range(26): z=.08+i*.09;cube((random.uniform(-.25,.25),random.uniform(-.25,.25),z),(2.3,3,.035),g,.012,(0,0,random.uniform(-.35,.35)))
    cube((0,0,3.15),(2.3,3,.06),h,.02,(.12,-.1,.12))
def forecast():
    floor(0,.1);
    for i in range(-11,12):
        for j in range(-5,6):
            v=1.3+math.sin(i*.42+j*.18)*.85+math.cos(j*.6+i*.12)*.35;t=(v-.1)/2.5;cube((i*.42,j*.42,v/2),(.34,.34,max(.1,v)),mat('f',tuple(x+.01 for x in mg(.2+t*.35)),.1,.1,coat=1) if t<.8 else mat('fh',mg(.8),.3,0,0,mg(.6+t*.25),5),.03)
def attrition():
    floor(0,.1);d=mat('d',(.12,.05,.2),.12,.2,coat=1);h=mat('h',mg(.85),.3,0,0,mg(.82),10)
    def pawn(x,y,m):
        bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=.3,radius2=.1,depth=.8,location=(x,y,.4));o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(m);ball((x,y,.94),.21,m,32)
    for i in range(-4,5):
        for j in range(-2,6):
            if (i,j)!=(1,-1): pawn(i*.85+(j%2)*.3,j*.85,d)
    pawn(1.5,-2.75,h)
def anomaly():
    floor(0,.1);d=mat('d',(.12,.05,.2),.12,.2,coat=1);st=mat('st',(.4,.25,.5),.2,1);h=mat('h',mg(.85),.3,0,0,mg(.82),10)
    def lock(x,y,m,s,up=0,turn=0,tilt=0,z=0):
        cube((x,y,.34+z),(.66,.3,.6),m,.08,(0,0,tilt))
        cu=bpy.data.curves.new('c','CURVE');cu.dimensions='3D';cu.bevel_depth=.05;cu.bevel_resolution=6;p=[(-.2,0,.0 if not up else .02)]+[(-.2*math.cos(k/16*math.pi),0,.36+.2*math.sin(k/16*math.pi)) for k in range(17)]+[(.2,0,.0 if not up else .24)]
        k=cu.splines.new('POLY');k.points.add(len(p)-1)
        for a,b in zip(k.points,p): a.co=(b[0]+.2,b[1],b[2],1)
        cu.use_fill_caps=True;o=bpy.data.objects.new('c',cu);cu.materials.append(s);bpy.context.collection.objects.link(o);o.rotation_euler=(0,0,tilt+turn);o.location=(x-.2*math.cos(tilt),y-.2*math.sin(tilt),.56+up+z)
    for i in range(-4,5):
        for j in range(-2,6):
            if (i,j) not in((1,0),(1,-1)): lock(i*1.0+(j%2)*.35,j*.95,d,st)
    lock(1.25,-.75,h,h,.16,.75,-.12,.75)
def spelling():
    floor(0,.1);g=mat('g',(.75,.45,.9),.08,.1,.6);h=mat('h',mg(.85),.3,0,0,mg(.82),8);x=-4.05
    for i,ch in enumerate('BENGLAURU'):
        up=i in(4,5);cu=bpy.data.curves.new('t','FONT');cu.body=ch;cu.size=1.5;cu.extrude=.2;cu.bevel_depth=.025;cu.bevel_resolution=3;cu.align_x='CENTER';o=bpy.data.objects.new('t',cu);o.location=(x,0,.55 if up else .04);o.rotation_euler=(math.pi/2,(.18 if i==4 else -.18) if up else 0,0);cu.materials.append(h if up else g);bpy.context.collection.objects.link(o);x+=1.0
def solver(q):
    src=open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'solver.py')).read().split('S=start(')[1].split('\n',1)[1]
    start(int(1600*q),int(1000*q),int(24 if q<.6 else 40),'solver');random.seed(4)
    exec(src.replace("random.seed(4)\n",''),globals())
J={'solver':solver,'memory':memory,'repair':repair,'router':router,
'assistant':lambda q:small('assistant',q,assistant,((4.6,-6.2,5.0),(0,0,.7),50,2,(.3,-1.2,1.2))),
'copilot':lambda q:small('copilot',q,copilot,((1.8,-7.6,1.3),(.55,0,.05),48,2,(1,-.3,-.4))),
'briefing':lambda q:small('briefing',q,briefing,((4.6,-6.0,4.6),(0,0,1.55),46,2.2,(0,-1.2,3))),
'forecast':lambda q:small('forecast',q,forecast,((3.6,-6.6,4.4),(-.2,0,.9),46,2,(0,-1.2,1.8))),
'attrition':lambda q:small('attrition',q,attrition,((3.4,-7.4,2.7),(.7,-.4,.5),50,1.6,(1.5,-2.75,.8))),
'anomaly':lambda q:small('anomaly',q,anomaly,((3.4,-7.4,2.9),(.7,-.4,.5),50,1.6,(1.25,-.75,1.2))),
'spelling':lambda q:small('spelling',q,spelling,((1.2,-12.2,2.8),(0,0,.95),42,2.2,(.4,-.2,1)))}
q=float(sys.argv[1])
import time
for n in sys.argv[2:]:
    t=time.time();J[n](q);print('DONE',n,round(time.time()-t),flush=True)
