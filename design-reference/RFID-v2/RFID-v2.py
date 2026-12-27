import bpy as b,math,os,random
from mathutils import Vector
from math import pi,sin,cos
os.chdir(os.path.dirname(os.path.abspath(__file__)))
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
def mat(n,c,metal=0,a=1,e=0):
 m=b.data.materials.new(n);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');col=tuple((v/255)**2.2 for v in bytes.fromhex(c))+(1,)
 for k,v in [('Base Color',col),('Metallic',metal),('Alpha',a),('Emission Color',col),('Emission Strength',e)]:p.inputs[k].default_value=v
 if a<1:m.surface_render_method='BLENDED'
 return m
W,K,R,G,B,T,L,F,H,D,C,Y,A=[mat(*i) for i in [('Ivory','fff9eb'),('Ink','182330'),('Scarlet','cb183e'),('Pine','077452'),('PCB','1556ad'),('Birch','edbc84'),('Lawn','94b637'),('Leaf','65a339'),('Fawn','ba8055'),('Cocoa','663725'),('Cream','ffe2ae'),('Gold','ffbd38',.45),('Aluminium','c5d2df',.65)]]
g=None
def obj(o,n,p,m=None):
 o.name=n;o.location=p;o.parent=g
 if m:o.data.materials.append(m)
 return o
def group(n,p=(0,0,0)):
 global g
 g=None;o=b.data.objects.new(n,None);s.collection.objects.link(o);g=obj(o,n,p)
def box(p,d,m=W,r=.015,n='Panel'):
 b.ops.mesh.primitive_cube_add(size=1);o=obj(b.context.object,n,p,m);o.dimensions=d;b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if r:
  v=o.modifiers.new('Edge','BEVEL');v.width=r;v.segments=3;v.harden_normals=True
 return o
def ball(p,d,m,n='Detail'):
 b.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10);o=obj(b.context.object,n,p,m);o.scale=d
 for f in o.data.polygons:f.use_smooth=True
 return o
def line(pts,m,r=.022,n='Cord',smooth=False):
 c=b.data.curves.new(n,'CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=1;c.resolution_u=5
 t=c.splines.new('BEZIER' if smooth else 'POLY')
 if smooth:
  t.bezier_points.add(len(pts)-1)
  for i,p in zip(t.bezier_points,pts):i.co=p;i.handle_left_type=i.handle_right_type='AUTO'
 else:
  t.points.add(len(pts)-1)
  for i,p in zip(t.points,pts):i.co=(*p,1)
 o=b.data.objects.new(n,c);s.collection.objects.link(o);return obj(o,n,(0,0,0),m)
def ring(x,y,z,r,m,w=.02):
 line([(x+r*cos(i*pi/20),y+r*sin(i*pi/20),z) for i in range(41)],m,w)
group('GrassBase')
box((0,0,-.17),(8.6,7,.28),W,.08);box((0,0,-.04),(8.59,6.99,.12),L,.05)
random.seed(1)
verts=[];faces=[]
for i in range(5500):
 x=random.uniform(-4.25,4.25);y=random.uniform(-3.45,3.45)
 if abs(x)<3.1 and y>-1.4 or -.4<x<2.45 and -2.82<y<-1.5:continue
 j=len(verts);verts.extend([(x-.014,y,.018),(x+.014,y,.018),(x+.025,y+.03,random.uniform(.035,.085))]);faces.append((j,j+1,j+2))
mesh=b.data.meshes.new('Turf');mesh.from_pydata(verts,[],faces);o=b.data.objects.new('Turf',mesh);s.collection.objects.link(o);obj(o,'Turf',(0,0,0),F)
group('Fence')
for side in (0,1,-1):
 for i in range(19 if not side else 14):
  x,y=(side*4,-3+i*.45) if side else (-4+i*8/18,-3.18)
  box((x,y,.36),(.065,.21,.7) if side else (.21,.065,.7),T,.03)
  ball((x,y,.7),(.033,.105,.105) if side else (.105,.033,.105),T)
 for z in (.22,.5):box((side*3.93,0 if side else -3.11,z),(.045,6.3,.085) if side else (8,.045,.085),T)
for x,y,h in [(3.53,.75,1.5),(-3.54,.3,1.14)]:
 group('YarnTree')
 box((x,y,h/2),(.13,.13,h),D,.055)
 ball((x,y,h),(.438,.438,.51),F)
 for i in range(-8,9):ring(x,y,h+i*.057,.42*math.sqrt(1-(i/9)**2),F if i%3 else L,.038)
group('Shell')
box((0,.68,.07),(6,3.94,.1))
for x,y,d in [(-2.96,.68,3.94),(2.96,1.6,2.1),(0,-.345,1.91)]:box((x,y,1.64),(.08,d,3.1))
for x in (-2.83,-.17):box((x,-1.25,1.64),(.34,.08,3.1))
for z,h in [(.36,.54),(2.61,1.16)]:box((-1.5,-1.25,z),(2.4,.08,h))
group('Window')
box((-1.5,-1.254,1.33),(2.35,.015,1.42),mat('Acrylic','c3f3ff',0,.085))
for z in (.63,2.03):box((-1.5,-1.33,z),(2.42,.08,.06),R)
for x in (-2.67,-.33):
 line([(x,-1.34,2.04),(x,-1.34,.6),((x-1.5)/2,-1.34,.26),(-1.5,-1.34,.59)],G,.059,smooth=True)
 for z in (.55,1.03,1.5,1.95):ball((x,-1.395,z),(.04,)*3,Y)
group('Reindeer',(-1.5,-.82,1.23))
ball((0,0,-.57),(.43,.31,.51),H);ball((0,0,0),(.59,.39,.49),H)
for k in [-1,1]:
 ball((k*.51,0,.26),(.23,.1,.12),H).rotation_euler.y=-k*.57
 line([(k*.27,0,.31),(k*.33,0,.61),(k*.53,0,.76)],D,.051)
 line([(k*.33,0,.61),(k*.26,0,.81)],D,.049)
 ball((k*.18,-.366,.04),(.053,.043,.073),K)
 ball((k*.19,-.402,.066),(.014,)*3,W)
ball((0,-.337,-.144),(.27,.112,.17),C);ball((0,-.454,-.09),(.09,.05,.066),R)
box((0,-.31,-.43),(.65,.07,.09),R);ball((0,-.37,-.49),(.088,)*3,Y)
group('LCD16x2')
box((-1.5,-1.35,2.61),(2.8,.08,.92),G)
box((-1.5,-1.43,2.6),(2.57,.14,.72),K,.045)
box((-1.5,-1.51,2.6),(2.35,.03,.54),mat('BlueLCD','103ae7',0,1,.55),.014,'LCDScreen')
for x in [-2.82,-.18]:
 for z in [2.24,2.98]:ball((x,-1.398,z),(.047,.018,.047),A)
txt=mat('Characters','ccfaff',0,1,1.3)
for z,st in [(2.7,'BLOCKED!'),(2.49,'Card Rejected')]:
 b.ops.object.text_add();o=obj(b.context.object,'LCDText',(-1.5,-1.531,z),txt);o.rotation_euler.x=pi/2;o.data.body=st;o.data.size=.199;o.data.space_character=1.15;o.data.align_x='CENTER';o.data.align_y='CENTER'
group('RFIDReader',(.072,-.68,1.95))
box((0,0,0),(.056,.78,1.22),B)
for i in range(4):
 a=.335-i*.031;u=-.55+i*.032;v=.1-i*.03
 line([(.033,y,z) for y,z in [(-a,u),(a,u),(a,v),(-a,v),(-a,u)]],C,.008)
box((.045,0,.28),(.055,.2,.2),K)
for i in range(8):box((.053,i*.08-.28,.53),(.075,.042,.11),Y,.005)
group('Entrance')
for x in [.365,2.635]:box((x,.6,1.65),(.73,.09,3.08))
box((1.5,.6,2.91),(1.58,.09,.56))
line([(.73,.52,.12),(.73,.52,2.63),(2.27,.52,2.63),(2.27,.52,.12)],R,.043)
for k in [-1,1]:line([(1.5,.46,2.59),(1.5+k*.31,.46,2.35),(1.5+k*.2,.46,2.32),(1.5,.46,2.59)],R,.039,smooth=True)
ball((1.5,.414,2.56),(.068,)*3,C)
box((1.5,-1.29,.1),(3,.08,.11),G)
group('DoorPivot',(.745,.61,.13));box((.755,0,1.24),(1.51,.064,2.48),W,.012,'DoorPanel')
for x,m,n in [(1.17,G,'GreenLED'),(1.85,mat('LitRed','ff1814',0,1,3),'RedLED')]:
 group(n);ball((x,.53,2.92),(.082,.101,.082),m)
 for j in (0,1):
  u=x+.07*j-.035
  line([(u,.645,2.92),(u-.105,.86,2.72)],K,.036,'Heatshrink')
  line([(u-.105,.86,2.72),(u-.12,.94,2.66),(u-.25,1.05,2.62)],A,.011,'Leg')
  if j:
   line([(u-.12,.94,2.66),(u-.25,1.05,2.62)],mat('Resistor','578a9e'),.033,'Resistor')
   for q in [.22,.4,.74]:
    line([(u-.12-.13*t,.94+.11*t,2.66-.04*t) for t in [q,q+.06]],D,.035)
purple=mat('Violet','6945af');cyan=mat('Sky','279ceb')
def wire(points,m,r=.016):
 line(points,m,r,'Jumper',True)
def sleeve(p,q,r=.07):line([p,q],K,r,'ShrinkTube')
group('Servo')
box((.47,.834,2.82),(.671,.365,.36),mat('Smoked','282326',0,.82),.035)
for x in (.08,.86):
 box((x,.78,2.82),(.14,.08,.29),K)
 ball((x,.83,2.82),(.04,.03,.04),A)
for x in (.2,.727):
 for z in (2.69,2.94):ball((x,1.024,z),(.023,)*3,A)
box((.41,1.034,2.97),(.3,.049,.058),W)
group('ArduinoUno')
box((-.083,.036,2.34),(.055,1.06,1.48),B,.012,'Uno PCB')
for y in [-.39,.475]:
 box((-.166,y,2.46),(.13,.075,1.14),K)
 for j in range(12):box((-.238,y,1.97+.09*j),(.026,.061,.04),Y,.003)
box((-.187,.33,1.716),(.23,.272,.327),A,.016,'USB-B down')
box((-.187,.33,1.55),(.155,.19,.012),K)
line([(-.214,-.22,1.54),(-.214,-.22,1.9)],K,.103,'DC Jack')
line([(-.214,-.22,1.536),(-.214,-.22,1.545)],A,.057)
box((-.156,.03,2.46),(.095,.18,.69),K)
for i in range(4):
 wire([(.125,-.96+i*.08,2.53),(.115,-.96+i*.08,3.225),(-.16,-.9+i*.08,3.246),(-.28,-.59,2.89-i*.08),(-.24,-.39,2.87-i*.09)],[R,G,B,K][i])
# LCD rear terminal
box((-1.37,-1.19,2.87),(1.15,.058,.11),K)
for i,m in enumerate([K,R,Y,G]):
 wire([(-1.1-i*.12,-1.16,2.87),(-.69,-.84,2.59+i*.034),(-.24,-.39,2.05+i*.09)],m)
group('Breadboard')
box((-2.82,1.56,1.92),(.19,1.23,1.66),W,.03)
box((-2.718,1.56,1.92),(.018,1.16,.044),A,0)
for j in range(10):
 for i in range(11):box((-2.72,1.06+i*.1,1.32+j*.115+(j>4)*.167),(.014,.032,.036),K,0)
for z,m in [(1.22,B),(2.61,R)]:box((-2.715,1.56,z),(.02,1.06,.016),m,0)
group('PowerPlate')
box((0,1.76,.175),(3.07,1.48,.092),W,.038)
group('BatteryHolder')
box((-.837,1.768,.254),(1.17,1.41,.081),K)
for y in (1.105,2.433):box((-.837,y,.463),(1.17,.087,.53),K,.041)
for x in (-1.104,-.578):
 line([(x,1.146,.51),(x,2.398,.51)],B,.231,'18650')
 ball((x,2.48,.48),(.072,.022,.072),Y)
 ball((x,2.5,.48),(.04,.014,.04),K)
for x,n in [(.172,'USB-C Charger'),(.974,'Boost')]:
 group(n);box((x,2.081,.254),(.525,.69,.055),B,.01)
 box((x,1.959,.321),(.174,.18,.082),K)
 for k in (-1,1):
  for y in [1.8,2.34]:ball((x+k*.204,y,.288),(.039,.039,.018),A)
 if x<.4:
  box((x,2.36,.341),(.281,.2,.126),A,.035);box((x,2.46,.342),(.211,.02,.072),K)
 else:
  box((x,2.23,.39),(.32,.208,.211),cyan);ball((x+.087,2.332,.39),(.046,.021,.046),Y)
group('RockerSwitch')
box((1.18,1.37,.327),(.386,.366,.2),K,.033)
box((1.18,1.37,.46),(.277,.3,.074),K,.027).rotation_euler.x=.29
group('Harness')
for i,m in enumerate([R,K]):
 v=.204*(2*i-1)
 wire([(-.55-i*.52,1.07,.421),(-.27,.951,.67+.13*i),(.172+v,1.8,.3)],m)
 wire([(.172+v,2.34,.29),(.56,2.15,.68+.14*i),(.974+v,2.34,.29)],m)
 wire([(.974+v,1.8,.294),(1.18+v*.56,1.56,.337),(1.18+v*.56,1.31,.35)],m)
 wire([(1.18+v*.56,1.215,.327),(.12,1.092,.92+i*.135),(-.42,.85,1.52),(-.237,.48,1.97+i*.09)],m)
for i,m in enumerate([purple,cyan,G,B,Y,R,K]):
 z=2.48+i*.058
 wire([(-.237,.475,2.33+i*.09),(-.7,1,2.88-i*.055),(-1.3,1.3,z),(-2.06,1.35,2.17+i*.07),(-2.53,1.06+i*.1,1.32),(-2.72,1.06+i*.1,1.32)],m,.019)
 box((-2.61,1.06+i*.1,1.32),(.163,.066,.075),K)
for i,m in enumerate([R,Y,D,B,K,G,purple]):
 if i<3:p=(.47+i*.043,.915,2.648)
 else:p=([1.85,1.85,1.17,1.17][i-3]+.07*((i-3)%2)-.285,1.05,2.62)
 wire([p,(.36,1.126,2.46+i*.022),(-.29,1.198,2.426+i*.022),(-.98,1.26,2.53+i*.022),(-1.76,1.44,2.11+i*.03),(-2.51,1.46+i*.1,1.716),(-2.72,1.46+i*.1,1.665)],m)
 wire([(-2.72,1.46+i*.1,2.52),(-1.94,1.65,2.98-i*.046),(-.62,1.04,2.88-i*.031),(-.235,.47,2.96-i*.09)],m)
sleeve((.27,1.14,2.511),(-.14,1.186,2.486),.092)
sleeve((-.51,1.22,2.514),(-.82,1.249,2.56),.094)
group('RFIDCard',(.57,-2.15,.065));box((0,0,0),(1.53,.92,.066),W,.032)
for i in range(3):line([(.31+(.11+i*.064)*cos(j*.08),(.11+i*.064)*sin(j*.08),.037) for j in range(-10,11)],A,.012)
group('BlueFob',(1.99,-2.1,.12));ball((0,0,0),(.33,.39,.101),B);ring(0,0,.083,.19,B);ring(.01,.41,0,.166,A,.025)
g=None
b.ops.object.select_all(action='SELECT');b.context.view_layer.objects.active=o=b.context.selected_objects[0]
for ob in s.objects:
 if ob.type=='EMPTY':ob.select_set(False)
b.context.view_layer.objects.active=b.context.selected_objects[0];b.ops.object.convert(target='MESH')
b.ops.export_scene.gltf(filepath=os.path.abspath('RFID-v2.glb'),export_format='GLB')
box((0,0,-.44),(200,200,.24),mat('Studio','11353d'))
s.world=b.data.worlds.new('Sky');s.world.color=(.34,.39,.45)
def aim(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
for p,en,size in [((-4,-5,9),1050,6),((6,-4,5),610,4),((0,6,7),1250,5)]:
 b.ops.object.light_add(type='AREA',location=p);l=b.context.object;l.data.energy=en;l.data.shape='DISK';l.data.size=size;aim(l,(0,0,1))
b.ops.object.camera_add();s.camera=cam=b.context.object;cam.data.type='ORTHO'
s.render.engine='CYCLES';s.cycles.samples=7;s.cycles.use_denoising=False;s.render.resolution_x=1440;s.render.resolution_y=960;s.render.resolution_percentage=100
for n,p,t,w in [('Front-v2',(5,-13,6),(0,0,1.08),11.6),('Rear-v2',(-.45,13,5.3),(0,1.42,1.66),7.1),('Inside-v2',(6,10,6),(0,1.3,1.5),8.2),('Overview-v2',(-5,10,14),(0,0,1),12)]:
 cam.location=p;aim(cam,t);cam.data.ortho_scale=w;s.render.filepath=os.path.abspath(n+'.png')
 if n=='Front-v2':b.ops.wm.save_as_mainfile(filepath=os.path.abspath('RFID-v2.blend'))
 b.ops.render.render(write_still=True)
