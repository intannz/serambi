# Blender 4.x: original editable miniature house, exported to GLB.
import bpy, math, random, os, sys
from mathutils import Vector
random.seed(23)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name,c,rough=.8,emission=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=rough
 if emission:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=emission
 return m
plaster=mat('Plaster — warm lime',(.78,.69,.49));wood=mat('Wood — aged teak',(.22,.105,.045));woodlight=mat('Wood — honey teak',(.44,.24,.095));base=mat('Stone — andesite',(.26,.29,.25));grout=mat('Grout',(.48,.43,.32));glass=mat('Window — amber',(.9,.51,.12),.3,.12);black=mat('Interior',(.046,.036,.027));green=mat('Shutter — forest',(.09,.24,.16));terr=[mat('Terracotta %02d'%i,(.47+i*.035,.125+i*.012,.051+i*.005)) for i in range(5)]
stone=[mat('Stone %d'%i,(.33+i*.035,.32+i*.031,.24+i*.025)) for i in range(4)]
clay=mat('Clay pot',(.56,.19,.08));leaf=mat('Leaf',(.16,.36,.10));leaf2=mat('Leaf light',(.32,.5,.12))
def mesh(name,vs,fs,m):
 me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def cube(name,loc,dim,m,b=.02):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if b:md=o.modifiers.new('soft edge','BEVEL');md.width=b;md.segments=2;md=o.modifiers.new('weighted normals','WEIGHTED_NORMAL')
 return o
def cyl(name,loc,r1,r2,depth,m,vertices=16):
 bpy.ops.mesh.primitive_cone_add(vertices=vertices,radius1=r1,radius2=r2,depth=depth,location=loc);o=bpy.context.object;o.name=name;o.data.materials.append(m)
 for f in o.data.polygons:f.use_smooth=True
 return o
def beam(name,a,b,w,m):
 a,b=Vector(a),Vector(b);d=b-a;o=cube(name,(a+b)/2,(w,w,d.length),m,.012);o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return o
cube('Raised stone footing',(0,0,.22),(5.3,3.95,.44),base,.07)
for row in range(2):
 for i in range(11):
  x=-2.44+i*.487+(row%2)*.08
  cube('Andesite block',(x,-1.99,.10+row*.20),(.442,.15,.166),random.choice(stone),.025)
cube('Plaster walls',(0,.05,1.57),(4.75,3.35,2.36),plaster,.045)
cube('Dark plinth',(0,.05,.52),(4.91,3.45,.18),wood,.015)
for x in [-2.34,2.34]:
 for y in [-1.63,1.69]:cube('Corner post',(x,y,1.57),(.16,.15,2.3),wood,.018)
cube('Upper beam',(0,-1.65,2.66),(4.95,.17,.17),wood,.016)
# porch and step
cube('Veranda floor',(0,-2.05,.46),(5.12,1.48,.18),woodlight,.04)
for i in range(14):cube('Veranda plank',(-2.37+i*.365,-2.05,.558),(.346,1.38,.055),woodlight,.009)
cube('Upper step',(0,-2.93,.24),(1.75,.38,.25),stone[2],.035)
cube('Lower step',(0,-3.16,.115),(2.05,.36,.17),stone[1],.035)
for x in [-2.35,2.35]:
 cube('Porch post',(x,-2.61,1.71),(.19,.19,2.3),wood,.024)
 cube('Post foot',(x,-2.61,.69),(.31,.31,.2),base,.025)
 beam('Porch brace',(x,-2.61,2.57),(x*.82,-2.61,2.9),.12,woodlight)
cube('Porch fascia',(0,-2.61,2.87),(5.1,.16,.19),wood,.028)
# door recessed rectangle plus panel and hardware
cube('Door frame',(0,-1.7,1.49),(1.1,.18,1.94),wood,.045)
cube('Door dark surround',(0,-1.818,1.49),(.87,.052,1.73),black,.01)
cube('Door leaf',(0,-1.85,1.48),(.77,.058,1.66),woodlight,.025)
for z in [1.0,1.63,2.06]:cube('Door raised panel',(0,-1.891,z),(.59,.035,.36),wood,.028)
cyl('Brass handle',(.23,-1.93,1.42),.045,.045,.04,mat('Brass',(.68,.4,.12),.35))
# Window glazing, shutters and trim
for x in [-1.55,1.55]:
 cube('Window frame',(x,-1.728,1.81),(1.03,.18,1.04),wood,.028)
 cube('Window glass',(x,-1.837,1.81),(.81,.04,.82),glass,.01)
 for off in [-.30,0,.30]:cube('Window mullion',(x+off,-1.87,1.81),(.049,.052,.84),wood,.008)
 cube('Window crossbar',(x,-1.87,1.81),(.83,.06,.055),wood,.008)
 cube('Window shutter left',(x-.61,-1.758,1.81),(.26,.09,1.02),green,.022)
 cube('Window shutter right',(x+.61,-1.758,1.81),(.26,.09,1.02),green,.022)
 for dx in [-.61,.61]:
  for j in range(6):cube('Shutter slat',(x+dx,-1.817,1.44+j*.14),(.21,.04,.025),woodlight,.004)
 cube('Window sill',(x,-1.83,1.24),(1.1,.22,.12),wood,.022)
# gable solid, roof backing and individual curved terracotta tiles
# Roof: eaves extend over porch, front slope longer than rear.
peak=4.37;eave=2.89;front=-3.0;back=2.17;ridge=.08
def roof_point(side,t):return (ridge+(front-ridge if side<0 else back-ridge)*t,peak-(peak-eave)*t)
for side in [-1,1]:
 vs=[(-2.87,*roof_point(side,0)),(2.87,*roof_point(side,0)),(2.87,*roof_point(side,1)),(-2.87,*roof_point(side,1))]
 o=mesh('Roof support',vs,[(0,1,2,3)],wood);o.modifiers.new('roof board','SOLIDIFY').thickness=.09
 for row in range(11 if side<0 else 8):
  nr=11 if side<0 else 8;t0=row/nr;t1=min(1.035,(row+1.13)/nr)
  for i in range(19):
   x=-2.86+i*.302;v=[]
   for t in [t0,t1]:
    y,z=roof_point(side,t)
    for j in range(5):
     q=j/4;v.append((x+.303*q,y,z+.044+math.sin(q*math.pi)*.064+random.random()*.006))
   fs=[(j,j+1,j+6,j+5) for j in range(4)]
   ob=mesh('Curved clay roof tile',v,fs,random.choice(terr));ob.modifiers.new('clay thickness','SOLIDIFY').thickness=.018
 for x in [-2.91,2.91]:
  y,z=roof_point(side,1);beam('Roof fascia', (x,ridge,peak),(x,y,z),.13,wood)
for i in range(19):
 o=cyl('Rounded ridge cap',(-2.75+i*.302,ridge,peak+.055),.117,.117,.31,random.choice(terr),12);o.rotation_euler[1]=math.pi/2
# triangular side gables under roof
for x in [-2.39,2.39]:
 mesh('Gable plaster',[(x,-1.68,2.75),(x,1.73,2.75),(x,.08,4.27)],[(0,1,2)],plaster)
 for y in [-1.20,-.85,-.5,-.15,.2,.55,.9,1.25]:
  zt=4.19-abs(y-.08)*.52
  cube('Gable vertical trim',(x,y,(2.78+zt)/2),(.055,.065,zt-2.78),wood,.005)
# bench and pots
cube('Bench seat',(-1.5,-2.28,.78),(1.2,.4,.10),woodlight,.024)
for x in [-2,-1.0]:cube('Bench leg',(x,-2.28,.65),(.09,.25,.22),wood,.01)
for x in [-2.12,2.07]:
 cyl('Potted clay',(x,-2.52,.72),.18,.24,.35,clay)
 cyl('Soil',(x,-2.52,.895),.19,.19,.025,black)
 for i in range(7):
  a=i*2*math.pi/7;v0=(x,-2.52,.91);v1=(x+math.cos(a)*.19,-2.52+math.sin(a)*.19,1.29+random.random()*.19)
  beam('Plant stem',v0,v1,.025,leaf)
  bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=1,location=v1);o=bpy.context.object;o.scale=(.085,.046,.175);o.rotation_euler[1]=math.sin(a)*.6;o.rotation_euler[0]=math.cos(a)*.6;o.data.materials.append(leaf if i%2 else leaf2)
# apply modifiers; merge by material to keep draw calls predictable
groups={}
for o in list(bpy.context.scene.objects):
 if o.type!='MESH':continue
 bpy.context.view_layer.objects.active=o;o.select_set(True)
 for md in list(o.modifiers):
  try:bpy.ops.object.modifier_apply(modifier=md.name)
  except RuntimeError:pass
 o.select_set(False);groups.setdefault(o.data.materials[0].name,[]).append(o)
for key,obs in groups.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in obs:o.select_set(True)
 bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();bpy.context.object.name=key
bpy.ops.object.select_all(action='SELECT')
path=os.path.abspath(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'rumah-master.glb')
bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_apply=True)
print('GLB_OUTPUT',path,os.path.getsize(path),'mesh_groups',len(groups))
