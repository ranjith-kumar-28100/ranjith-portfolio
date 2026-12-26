import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));from lib import *
q=float(sys.argv[1]) if len(sys.argv)>1 else 1
S=start(1,1,1,'x');random.seed(4)
floor(0,.12)
gl=[mat('g%d'%i,tuple(min(1,v*1.6+.05) for v in mg(.25+i*.09)),.06,0,.85) for i in range(4)]
hot=[mat('h%d'%i,mg(.8),.3,0,0,mg(.62+i*.1),7+i*4) for i in range(3)]
base=cube((0,0,-50),(.86,.86,.86),gl[0],.07)
for x in range(-9,10):
    for y in range(-6,13):
        d=math.hypot(x+.5,y-2);h=max(0,random.random()*2.6-d*.10);n=int(h)+(1 if random.random()<.75 else 0)
        for z in range(n): dup(base,(x,y,.45+z*.9),gl[random.randrange(4)])
for p,r in (((-.2,1.3,4.6),(.5,.3,.7)),((2.7,2.2,5.9),(.2,.8,.3)),((-3.4,3.2,6.1),(.9,.2,.4)),((.9,-1.6,3.3),(.15,.35,.2)),((5.1,4.4,4.8),(.5,.6,.1))):
    o=dup(base,p,hot[random.randrange(3)],r)
area((-8,-6,12),(0,2,0),6,1500,mg(.62));area((10,8,9),(0,2,0),5,2200,mg(.36));area((0,16,7),(0,0,1),12,1600,mg(.75),2)
cam((7.6,-11.6,7.6),(0,1.6,2.5),38,1.6,(-.2,1.3,4.2))
go()
