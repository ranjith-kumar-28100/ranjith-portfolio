import bpy, math, random, sys
from mathutils import Vector
M=[(.04,.02,.08),(.23,.06,.44),(.55,.16,.51),(.87,.29,.41),(1,.62,.43),(.99,.99,.75)]
def mg(t):
    t=max(0,min(.9999,t))*5;i=int(t);f=t-i;c=[M[i][k]+(M[i+1][k]-M[i][k])*f for k in range(3)]
    return tuple(v**2.2 for v in c)
def start(w,h,s,name):
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
    S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=s;S.cycles.use_denoising=True;S.cycles.denoiser='OPENIMAGEDENOISE'
    S.cycles.max_bounces=8;S.cycles.transmission_bounces=8;S.cycles.glossy_bounces=4;S.cycles.diffuse_bounces=2;S.cycles.caustics_refractive=False;S.cycles.caustics_reflective=False;S.cycles.adaptive_threshold=.03;S.cycles.sample_clamp_indirect=6
    S.render.resolution_x=w;S.render.resolution_y=h;S.render.image_settings.file_format='PNG';S.render.filepath=__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),name+'.png')
    S.view_settings.view_transform='AgX';
    try: S.view_settings.look='AgX - Medium High Contrast'
    except Exception as e: print(e)
    W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(*mg(.13),1);W.node_tree.nodes['Background'].inputs[1].default_value=.35
    return S
def mat(name='m',col=(.8,.8,.8),rough=.2,metal=0,trans=0,emit=None,es=0,ior=1.45,coat=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value=(*col,1);b['Roughness'].default_value=rough;b['Metallic'].default_value=metal;b['Transmission Weight'].default_value=trans;b['IOR'].default_value=ior;b['Coat Weight'].default_value=coat
    if emit:
        emit=mg(.60+.10*min(1,es/30));es=min(4.2,1.7+es*.07)
        b['Emission Color'].default_value=(*emit,1);b['Emission Strength'].default_value=es
    return m
def cube(loc,size,m,bev=.04,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot);o=bpy.context.object;o.scale=size;bpy.ops.object.transform_apply(location=False,rotation=False)
    if bev:
        k=o.modifiers.new('b','BEVEL');k.width=bev;k.segments=3
        bpy.ops.object.shade_smooth()
    o.data.materials.append(m);return o
def ball(loc,r,m,seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc,segments=seg,ring_count=seg//2);o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(m);return o
def dup(o,loc,m=None,rot=None,sc=None):
    n=o.copy()
    if m: n.data=o.data.copy();n.data.materials.clear();n.data.materials.append(m)
    n.location=loc
    if rot:n.rotation_euler=rot
    if sc:n.scale=sc
    bpy.context.collection.objects.link(n);return n
def area(loc,target,size,power,col,sy=None):
    l=bpy.data.lights.new('a','AREA');l.energy=power*1.7;l.size=size;l.color=col
    if sy: l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o)
def cam(loc,target,lens=50,f=None,focus=None):
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o);bpy.context.scene.camera=o
    if f:c.dof.use_dof=True;c.dof.aperture_fstop=f;c.dof.focus_distance=(Vector(focus or target)-Vector(loc)).length
def floor(z=0,rough=.18,col=(.022,.01,.045)):
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,z));bpy.context.object.data.materials.append(mat('f',col,max(rough,.3),0,coat=.15))
def go():
    from PIL import Image,ImageFilter,ImageChops
    S=bpy.context.scene;bpy.ops.render.render(write_still=True);f=S.render.filepath
    im=Image.open(f).convert('RGB');w=im.width
    hi=im.point(lambda v:max(0,int((v-150)*2.4)));g=im
    for r,k in((w/160,.45),(w/45,.4),(w/16,.32)): b=hi.filter(ImageFilter.GaussianBlur(r)).point(lambda v,k=k:int(v*k));g=ImageChops.screen(g,b)
    g.save(f[:-4]+'.jpg',quality=88,optimize=True)
    m=bpy.data.materials.new('z');m.use_nodes=True;n=m.node_tree.nodes;n.clear();l=m.node_tree.links
    c=n.new('ShaderNodeCameraData');r=n.new('ShaderNodeMapRange');e=n.new('ShaderNodeEmission');o=n.new('ShaderNodeOutputMaterial');D=S.camera.data.dof.focus_distance or 8
    r.inputs[1].default_value=D*.45;r.inputs[2].default_value=D*2.1;r.inputs[3].default_value=1;r.inputs[4].default_value=0
    l.new(c.outputs['View Z Depth'],r.inputs[0]);l.new(r.outputs[0],e.inputs['Color']);l.new(e.outputs[0],o.inputs['Surface'])
    bpy.context.view_layer.material_override=m;S.world.node_tree.nodes['Background'].inputs[1].default_value=0;S.view_settings.view_transform='Raw';S.view_settings.look='None';S.camera.data.dof.use_dof=False
    S.render.resolution_x=480;S.render.resolution_y=int(480*im.height/im.width);S.cycles.samples=8;S.cycles.use_denoising=False;S.render.filepath=f[:-4]+'_z.png';bpy.ops.render.render(write_still=True)
    Image.open(f[:-4]+'_z.png').convert('L').filter(ImageFilter.GaussianBlur(3)).save(f[:-4]+'_z.jpg',quality=80)
