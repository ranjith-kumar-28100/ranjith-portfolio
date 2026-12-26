// The live 3D world behind the page: a knowledge graph, then a particle sea that changes shape as you scroll.
const T3=VENDOR.THREE;
const MG=`vec3 mg(float t){t=clamp(t,0.,.999)*5.;vec3 a=vec3(.04,.02,.08),b=vec3(.23,.06,.44),c=vec3(.55,.16,.51),d=vec3(.87,.29,.41),e=vec3(1.,.62,.43),f=vec3(.99,.99,.75);if(t<1.)return mix(a,b,t);if(t<2.)return mix(b,c,t-1.);if(t<3.)return mix(c,d,t-2.);if(t<4.)return mix(d,e,t-3.);return mix(e,f,t-4.);}`;
const SHAPES=['name','cloud','wave','bloom','knot','tunnel','land','brain','globe','hole'];
/* Brightness per shape. The wave, bloom, knot, brain and globe sit behind text, so they stay dim. */
const GLOW=[.045,.6,.26,.13,.08,.8,1.,.2,.3,.35],glow=s=>{const i=Math.max(0,Math.min(GLOW.length-1,Math.floor(s))),j=Math.min(GLOW.length-1,i+1);return GLOW[i]+(GLOW[j]-GLOW[i])*Math.max(0,Math.min(1,s-i))};
class World{
  constructor(cv,graph,word,calm){
    this.calm=calm;this.graph=graph;this.stage=calm?1:0;this.want=1;this.t=0;this.mx=0;this.my=0;this.sx=0;this.sy=0;this.pulse=9;this.on=true;
    this.lite=innerWidth<700||(navigator.hardwareConcurrency||8)<4;
    const r=this.r=new T3.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:'high-performance'});r.outputColorSpace='srgb-linear';r.setClearColor(new T3.Color().setRGB(.043,.02,.078),1);r.toneMapping=T3.NoToneMapping;
    this.scene=new T3.Scene();this.cam=new T3.PerspectiveCamera(48,1,.05,80);this.cam.position.z=7;
    this.sea(word);this.net();
    this.comp=new T3.EffectComposer(r);this.comp.addPass(new T3.RenderPass(this.scene,this.cam));this.bloom=new T3.UnrealBloomPass(new T3.Vector2(256,256),.75,.7,.22);this.comp.addPass(this.bloom);this.comp.addPass(new T3.OutputPass());
    this.q=1;this.size();
  }
  /* Every shape is a row block in one float texture, so the graphics card can blend between any two. */
  sea(word){
    const W=this.lite?128:220,H=this.lite?120:200,N=W*H,S=SHAPES.length,data=new Float32Array(N*S*4),R=Math.random,gs=()=>(R()+R()+R()-1.5)/1.5;
    /* The name fills the width; on tall screens it breaks after the first word. */
    const sp=word.indexOf(' '),rows=innerWidth<innerHeight&&sp>0?[word.slice(0,sp),word.slice(sp+1)]:[word],ch=220*rows.length;
    const c=document.createElement('canvas');c.width=900;c.height=ch;const x=c.getContext('2d'),font=z=>{x.font=`800 ${z}px Display,Arial`;x.letterSpacing=z*.05+'px'};font(200);const tw=Math.max(...rows.map(r=>x.measureText(r).width));font(Math.min(200,172000/tw));x.textAlign='center';x.textBaseline='middle';rows.forEach((r,i)=>x.fillText(r,450,112+220*i));
    const im=x.getImageData(0,0,900,ch).data,pts=[];for(let j=0;j<ch;j+=2)for(let i=0;i<900;i+=2)if(im[(j*900+i)*4+3]>128)pts.push([i,j]);
    const span=Math.min(9.6,2*7*Math.tan(24*Math.PI/180)*(innerWidth/innerHeight)*.88)/900;
    const f={
      name:()=>{const p=pts[R()*pts.length|0]||[450,ch/2];return[(p[0]-450+R()*2)*span,-(p[1]-ch/2+R()*2)*span,gs()*.06,.62+R()*.3]},
      cloud:()=>{const a=R()*6.283,r=4.2+R()**.7*6;return[Math.cos(a)*r,gs()*2.2+Math.sin(a*2)*.7,Math.sin(a)*r-3,.3+R()*.42]},
      wave:i=>{const u=(i%W)/W-.5,v=(i/W|0)/H-.5,X=u*13,Z=v*9-1,h=Math.sin(X*.9)*.55+Math.cos(Z*1.1+X*.3)*.5;return[X,h-1.1,Z,.34+h*.34]},
      bloom:()=>{const u=R()*6.283,v=Math.acos(2*R()-1),k=1+.42*Math.sin(5*u)*Math.sin(v)**2+.25*Math.cos(6*v),r=2.05*k*(R()<.8?1:R());return[r*Math.sin(v)*Math.cos(u),r*Math.cos(v),r*Math.sin(v)*Math.sin(u),.3+k*.3]},
      knot:()=>{const a=R()*6.283,r=1.75+.65*Math.cos(3*a),w=R()**2*.3,b=R()*6.283,c2=R()*6.283;return[r*Math.cos(2*a)+w*Math.cos(b),.9*Math.sin(3*a)*1.1+w*Math.sin(b),r*Math.sin(2*a)+w*Math.cos(c2),.42+(1-w/.3)*.42]},
      tunnel:()=>{const a=R()*6.283,r=3.2+gs()*.9;return[Math.cos(a)*r*1.5,Math.sin(a)*r,-R()*24+6,.16+R()*.3]},
      land:i=>{const u=(i%W)/W-.5,v=(i/W|0)/H;const X=u*24,Z=6-v*19,m=Math.min(1,Math.abs(X)/4.5),h=(Math.abs(Math.sin(X*.75+Z*.4))+Math.abs(Math.cos(Z*.7-X*.3)))*1.15*m*m;return[X,h-2.1,Z,.2+h*.26]},
      brain:()=>{const s=R()<.5?-1:1,u=R()*6.283,v=Math.acos(2*R()-1);let a=Math.sin(v)*Math.cos(u),b=Math.cos(v),d=Math.sin(v)*Math.sin(u);const w=Math.abs(Math.sin(a*7+Math.sin(d*6)*1.5)*Math.cos(b*7+Math.sin(a*5)*1.4)),k=1-.2*(1-w)**4-.03*R();let X=a*1.02*k,Y=b*1.35*k,Z=d*1.95*k;if(Y<-.55)Y=-.55+(Y+.55)*.45;if(X*s<0)X*=.14;return[(X+s*.1)*1.45,Y*1.45,Z*1.45,.3+w*.5]},
      globe:()=>{const u=R()*6.283,v=Math.acos(2*R()-1),r=R()<.55?2.6:2.6+R()**2*4;return[r*Math.sin(v)*Math.cos(u),r*Math.cos(v),r*Math.sin(v)*Math.sin(u),.18+R()*.25]},
      hole:()=>{const a=R()*6.283,q=R(),r=1.35+q*q*6;if(R()<.16){const z=R()*6.283;return[Math.cos(z)*1.42,Math.sin(z)*1.42,gs()*.05,.95]}return[Math.cos(a)*r,gs()*.05*r,Math.sin(a)*r,.98-q*.78]}};
    SHAPES.forEach((n,s)=>{for(let i=0;i<N;i++)data.set(f[n](i),(s*N+i)*4)});
    const tex=new T3.DataTexture(data,W,H*S,T3.RGBAFormat,T3.FloatType);tex.minFilter=tex.magFilter=T3.NearestFilter;tex.needsUpdate=true;
    const g=new T3.BufferGeometry(),uv=new Float32Array(N*3),rn=new Float32Array(N*3);for(let i=0;i<N;i++){uv.set([(i%W+.5)/W,((i/W|0)+.5)/H,0],i*3);rn.set([R(),R(),R()],i*3)}
    g.setAttribute('position',new T3.BufferAttribute(uv,3));g.setAttribute('rn',new T3.BufferAttribute(rn,3));
    this.U={tex:{value:tex},s:{value:0},t:{value:0},px:{value:1},pulse:{value:9},rot:{value:0},fly:{value:0},dim:{value:1},m:{value:new T3.Vector3()}};
    const mat=new T3.ShaderMaterial({uniforms:this.U,transparent:true,depthWrite:false,depthTest:false,blending:T3.AdditiveBlending,vertexShader:`uniform sampler2D tex;uniform float s,t,px,pulse,rot,fly;uniform vec3 m;attribute vec3 rn;varying float H,A;const float S=${S}.;
      vec4 at(float k){return texture2D(tex,vec2(position.x,(position.y+k)/S));}
      void main(){float k=floor(s),f=smoothstep(rn.x*.42,rn.x*.42+.58,s-k);vec4 a=at(k),b=at(min(k+1.,S-1.));
      float spin=k==9.||(k==8.&&f>.5)?1.:0.;vec4 q=mix(a,b,f);vec3 p=q.xyz;float bur=sin(f*3.1416);
      p+=normalize(vec3(rn-.5)+.001)*bur*1.5*rn.y;float an=bur*2.4*(rn.z-.5);p.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*p.xz;
      float ho=smoothstep(8.3,9.,s);float rr=length(p.xz);float sw=ho*t*1.6/max(.6,rr*.75);p.xz=mat2(cos(sw),-sin(sw),sin(sw),cos(sw))*p.xz;
      float tn=smoothstep(4.4,5.,s)*(1.-smoothstep(5.,5.7,s));p.z=mix(p.z,mod(p.z+fly*1.+t*.8+18.,24.)-18.,tn);
      float ld=smoothstep(5.5,6.,s)*(1.-smoothstep(6.,6.6,s));if(p.z>-12.5)p.z=mix(p.z,mod(p.z+fly+t*.35+12.4,18.4)-12.4,ld);
      float wv=smoothstep(1.4,2.,s)*(1.-smoothstep(2.,2.6,s));p.y+=wv*sin(p.x*1.1+t*1.4)*.22;
      p+=vec3(sin(t*.6+rn.x*40.),cos(t*.5+rn.y*40.),sin(t*.4+rn.z*40.))*.03;
      float hr=length(p);float ring=exp(-pow((hr-pulse*5.)*1.6,2.));p+=normalize(p+.001)*ring*.5;
      float yr=rot*(1.-ld)*(1.-tn);p.xz=mat2(cos(yr),-sin(yr),sin(yr),cos(yr))*p.xz;
      if(ho>0.){float c=cos(.42*ho),d=sin(.42*ho);if(q.w<.94||k<9.)p.yz=mat2(c,d,-d,c)*p.yz;}
      vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;vec2 nd=gl_Position.xy/gl_Position.w;
      H=q.w+ring*.6;A=smoothstep(.3,1.6,-mv.z)*smoothstep(36.,14.,-mv.z);gl_PointSize=clamp(px*(.5+rn.y*rn.y*1.2)*(1.+ring)/-mv.z,1.,13.);}`,
      fragmentShader:`uniform float dim;varying float H,A;${MG}void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(mg(H)*exp(-d*d*3.5)*A*dim,1.);}`});
    this.pts=new T3.Points(g,mat);this.pts.frustumCulled=false;this.scene.add(this.pts);this.N=N;
    this.SU={t:this.U.t,k:{value:0}};this.sun=new T3.Mesh(new T3.PlaneGeometry(24,24),new T3.ShaderMaterial({uniforms:this.SU,transparent:true,depthWrite:false,depthTest:false,blending:T3.AdditiveBlending,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float t,k;varying vec2 v;${MG}void main(){float d=length(v)*2.55;float y=v.y*2.55;float disc=smoothstep(1.,.985,d);float cut=y<.28?smoothstep(.0,.05,abs(fract((y+t*.018)*6.5)-.5)-(.02+(.28-y)*.2)):1.;vec3 c=mg(.4+.36*(y*.5+.5))*disc*cut*.46+mg(.5)*exp(-max(0.,d-1.)*3.4)*.13*step(1.,d);gl_FragColor=vec4(c*k,1.);}`}));this.sun.position.set(0,2.2,-13.5);this.sun.renderOrder=-1;this.scene.add(this.sun);
  }
  /* Force-directed layout, solved once at the start. */
  net(){
    const{nodes,edges}=this.graph,n=nodes.length,P=nodes.map((d,i)=>{const a=i*2.399,y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y);return i?[Math.cos(a)*r*2.4,y*2,Math.sin(a)*r*2.4]:[0,0,0]}),V=P.map(()=>[0,0,0]);
    for(let it=0;it<320;it++){const k=.09*(1-it/330);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const d=[0,1,2].map(q=>P[i][q]-P[j][q]),l=Math.max(.12,d[0]**2+d[1]**2+d[2]**2),fo=.34/l;for(let q=0;q<3;q++){V[i][q]+=d[q]*fo;V[j][q]-=d[q]*fo}}
      for(const[a,b]of edges){const rest=a===0?1.75:1.12;const d=[0,1,2].map(q=>P[b][q]-P[a][q]),l=Math.hypot(...d)||1,fo=(l-rest)*1.7;for(let q=0;q<3;q++){V[a][q]+=d[q]/l*fo;V[b][q]-=d[q]/l*fo}}
      for(let i=0;i<n;i++){for(let q=0;q<3;q++){V[i][q]-=P[i][q]*(q===1?.62:.4);if(i)P[i][q]+=Math.max(-.3,Math.min(.3,V[i][q]*k));V[i][q]=0}}}
    const sc=[0,1,2].map(q=>P.map(p=>Math.abs(p[q])).sort((a,b)=>a-b)[Math.floor(n*.86)]||1);this.P=P.map(p=>p.map((v,q)=>{const u=v/sc[q];return Math.sign(u)*Math.min(Math.abs(u),1+(Math.abs(u)-1)*.35)*[2.4,2.1,1.9][q]}));this.adj=nodes.map(()=>new Set());edges.forEach(([a,b])=>{this.adj[a].add(b);this.adj[b].add(a)});
    this.g=new T3.Group();this.scene.add(this.g);this.lit=nodes.map(()=>1);this.lw=nodes.map(()=>1);this.sel=-1;this.hits=null;
    const geo=new T3.IcosahedronGeometry(1,this.lite?3:5);this.NU={t:this.U.t};
    const nm=new T3.ShaderMaterial({uniforms:this.NU,transparent:true,vertexShader:`attribute float heat,lit;varying vec3 N,E;varying float H,L;void main(){vec4 w=modelViewMatrix*instanceMatrix*vec4(position,1.);N=normalize(mat3(modelViewMatrix*instanceMatrix)*normal);E=normalize(-w.xyz);H=heat;L=lit;gl_Position=projectionMatrix*w;}`,
      fragmentShader:`uniform float t;varying vec3 N,E;varying float H,L;${MG}void main(){vec3 n=normalize(N),r=reflect(-E,n);float f=pow(1.-max(0.,dot(n,E)),2.6);float a=smoothstep(.55,.62,r.y)*smoothstep(.95,.7,r.y)*step(-.5,r.x),b=smoothstep(.78,.8,-r.x)*smoothstep(-.2,.4,r.y);vec3 c=mg(.16+H*.5)*(.6+.5*max(0.,n.y))+mg(H+.18)*f*1.9+vec3(1.,.85,.95)*a*.75+mg(.55)*b*.8;gl_FragColor=vec4(c*L,.35+.65*L);}`});
    this.balls=new T3.InstancedMesh(geo,nm,n);this.heatA=new T3.InstancedBufferAttribute(new Float32Array(nodes.map(d=>d.heat)),1);this.litA=new T3.InstancedBufferAttribute(new Float32Array(n).fill(1),1);geo.setAttribute('heat',this.heatA);geo.setAttribute('lit',this.litA);this.balls.frustumCulled=false;this.g.add(this.balls);
    const lp=[],lh=[],li=[];edges.forEach(([a,b],e)=>{lp.push(...this.P[a],...this.P[b]);lh.push(0,1);li.push(e,e)});const lg=new T3.BufferGeometry();lg.setAttribute('position',new T3.BufferAttribute(new Float32Array(lp),3));lg.setAttribute('u',new T3.BufferAttribute(new Float32Array(lh),1));lg.setAttribute('e',new T3.BufferAttribute(new Float32Array(li),1));this.eA=new T3.BufferAttribute(new Float32Array(edges.length*2).fill(.5),1);lg.setAttribute('l',this.eA);
    const lm=new T3.ShaderMaterial({uniforms:this.NU,transparent:true,depthWrite:false,blending:T3.AdditiveBlending,vertexShader:`attribute float u,e,l;varying float U,E,L;void main(){U=u;E=e;L=l;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float t;varying float U,E,L;${MG}void main(){float p=fract(t*.28+E*.377);float d=U-p;float s=exp(-d*d*260.)+.5*exp(-max(0.,p-U)*9.)*step(U,p);gl_FragColor=vec4(mg(.55)*(.14+L*.75)+mg(.92)*s*(.2+L*1.6),1.);}`});
    this.g.add(new T3.LineSegments(lg,lm));
    this.icons=nodes.map((d,i)=>{if(!d.icon)return null;const c=document.createElement('canvas');const z=d.kind==='Company'?2:1;c.width=c.height=128*z;const tx=new T3.CanvasTexture(c);const s=new T3.Sprite(new T3.SpriteMaterial({map:tx,transparent:true,depthWrite:false,depthTest:true}));const img=new Image();img.onload=()=>{c.getContext('2d').drawImage(img,14*z,14*z,100*z,100*z);tx.needsUpdate=true};img.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${100*z}" height="${100*z}" viewBox="${d.icon[0]}" fill="#fff">${d.icon[1].replace(/currentColor/g,'#fff')}</svg>`);this.g.add(s);return s});
    this.dm=new T3.Object3D();this.v=new T3.Vector3();
  }
  size(){const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,this.lite?1.5:1.6)*this.q;this.W=w;this.H=h;this.r.setPixelRatio(d);this.r.setSize(w,h,false);this.comp.setPixelRatio(d);this.comp.setSize(w,h);this.bloom.setSize(w*d*.5,h*d*.5);this.cam.aspect=w/h;this.cam.fov=w/h<.75?66:48;this.cam.updateProjectionMatrix();this.U.px.value=h*d*.052}
  pick(x,y){let best=-1,bd=34;this.g.updateMatrixWorld();this.P.forEach((p,i)=>{const s=this.screen(i);if(s.z>1)return;const d=Math.hypot(s.x-x,s.y-y);if(d<bd+(this.graph.nodes[i].r*60)){if(d<bd||best<0){bd=d;best=i}}});return best}
  screen(i){const v=this.v.set(...this.P[i]).applyMatrix4(this.g.matrixWorld).project(this.cam);return{x:(v.x+1)/2*this.W,y:(1-v.y)/2*this.H,z:v.z}}
  focus(i){this.sel=i;this.relight()}
  relight(){const s=this.sel,h=this.hits;this.lw=this.graph.nodes.map((_,i)=>h?(h.has(i)?1.5:[...h].some(k=>this.adj[k].has(i))?.7:.16):s<0?1:i===s?1.6:this.adj[s].has(i)?1.15:.14)}
  frame(now,dt){
    this.t+=this.calm?0:dt;const k=1-Math.exp(-dt*3.4);this.U.t.value=this.t;this.sx+=(this.mx-this.sx)*k;this.sy+=(this.my-this.sy)*k;this.pulse+=dt*.75;this.U.pulse.value=this.pulse;
    this.stage+=(this.want-this.stage)*(this.calm?1:1-Math.exp(-dt*4.5));const s=this.stage;this.U.s.value=Math.max(0,Math.min(SHAPES.length-1.001,s));this.U.rot.value=this.t*.06+this.sx*.25;this.U.fly.value=scrollY*.0042;
    const narrow=this.W<900,gv=Math.max(0,Math.min(1,s-.35))*Math.max(0,1-Math.max(0,s-1)*1.7);this.g.visible=gv>.01;
    const dive=Math.max(0,s-1);this.yaw=(this.yaw||.4)+(this.sel>=0||this.hits?0:dt*.07);this.dy=this.dy||0;this.dx=this.dx||0;this.g.rotation.set(this.sy*.18+this.dx,this.yaw+this.dy+this.sx*.22,0);
    const fo=this.hits&&this.hits.size?[...this.hits][0]:this.sel;this.fp=this.fp||new T3.Vector3();const tgt=new T3.Vector3();if(fo>=0)tgt.set(...this.P[fo]).applyEuler(this.g.rotation).multiplyScalar(-.62);
    const home=narrow?[0,this.W<700?2.25:1.4,-.4]:[this.hits||this.sel>=0?-.4:1.95,.36,0];tgt.add(this.v.set(...home));this.fp.lerp(tgt,k);this.g.position.copy(this.fp);this.zo=(this.zo||0)+((fo>=0?1.35:0)-(this.zo||0))*k;
    const gs=(this.W<700?.66:narrow?.8:1)*(.25+.75*gv);this.g.scale.setScalar(gs);this.g.position.z+=dive*7;
    this.cam.position.set(this.sx*.35,-this.sy*.25,7-this.zo);this.cam.lookAt(0,0,0);
    const n=this.P.length;for(let i=0;i<n;i++){this.lit[i]+=(this.lw[i]-this.lit[i])*k;const d=this.graph.nodes[i],b=1+(this.calm?0:.05*Math.sin(this.t*1.6+i*2)),r=d.r*b*(this.lit[i]>1.2?1.25:1);this.dm.position.set(...this.P[i]);this.dm.scale.setScalar(r);this.dm.updateMatrix();this.balls.setMatrixAt(i,this.dm.matrix);this.litA.array[i]=Math.min(1.35,this.lit[i])*gv;const ic=this.icons[i];if(ic){this.v.set(0,0,1).applyQuaternion(this.cam.quaternion).applyQuaternion(this.g.quaternion.clone().invert()).multiplyScalar(r*1.03);ic.position.set(...this.P[i]).add(this.v);ic.scale.setScalar(r*(d.kind==='Company'?1.95:1.3));ic.material.opacity=Math.min(1,this.lit[i])*gv}}
    this.balls.instanceMatrix.needsUpdate=true;this.litA.needsUpdate=true;this.graph.edges.forEach(([a,b],e)=>{const l=Math.min(this.lit[a],this.lit[b])*gv*.75;this.eA.array[e*2]=this.eA.array[e*2+1]=l});this.eA.needsUpdate=true;
    this.SU.k.value=Math.max(0,1-Math.abs(s-6)*1.6);this.sun.visible=this.SU.k.value>0;this.U.dim.value=(s<.5?1:Math.max(.36,Math.min(1,this.W/this.H/1.25)))*glow(s);
    this.comp.render();
    /* Lower the resolution if the machine is struggling. */
    this.ft=(this.ft||16)*.95+dt*1000*.05;this.fc=(this.fc||0)+1;if(this.fc>90&&this.ft>30&&this.q>.5){this.q*=.78;this.fc=0;this.size()}
  }
}

/* Turns a render and its depth map into a picture you can look around in. One hidden canvas draws them all. */
class Living{
  constructor(calm){this.calm=calm;this.items=[];const c=this.c=document.createElement('canvas'),g=this.g=c.getContext('webgl',{premultipliedAlpha:false,preserveDrawingBuffer:true});if(!g)return;this.ok=true;
    const p=this.p=g.createProgram(),s=(t,x)=>{const o=g.createShader(t);g.shaderSource(o,x);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)};
    s(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}');
    s(g.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D c,z;uniform vec2 o,cr;uniform float t,re,zoom;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 u=(v-.5)*cr/zoom+.5;vec2 q=u;for(int i=0;i<6;i++){float d=texture2D(z,q).r;q=u+o*(d-.38);}vec3 k=texture2D(c,q).rgb;float d=texture2D(z,q).r;float l=dot(k,vec3(.3,.5,.2));
    float sw=v.x*.8+v.y*.6;float band=exp(-pow((fract(t*.085)*2.6-.6-sw)*3.6,2.));k+=k*band*(.55+d)*1.1;k*=1.+.24*sin(t*1.7+d*9.)*smoothstep(.45,.9,l);
    float e=n(v*7.)*.65+n(v*21.)*.35;float a=smoothstep(e-.06,e+.06,re*1.15-.07);float edge=(1.-abs(a*2.-1.))*step(.01,re)*step(re,.99);k=mix(vec3(.043,.02,.078),k,a)+vec3(1.,.5,.35)*edge*1.4;gl_FragColor=vec4(k,1.);}`);
    g.linkProgram(p);g.useProgram(p);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(p,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);this.u={};for(const n of['c','z','o','cr','t','re','zoom'])this.u[n]=g.getUniformLocation(p,n);g.uniform1i(this.u.c,0);g.uniform1i(this.u.z,1);this.cache={}}
  tex(src){if(this.cache[src])return this.cache[src];const g=this.g,o=this.cache[src]={t:g.createTexture(),ok:false},i=new Image();i.onload=()=>{g.bindTexture(g.TEXTURE_2D,o.t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,i);for(const[a,b]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,a,b);o.a=i.width/i.height;o.ok=true};i.src=src;return o}
  add(cv,name){const it={cv,x:cv.getContext('2d'),name,re:this.calm?1:0,on:false,mx:0,my:0,sx:0,sy:0,zoom:1.12};cv._it=it;this.items.push(it);return it}
  clear(){this.items=[]}
  frame(t,dt,gx,gy){if(!this.ok)return;const g=this.g;for(const it of this.items){if(!it.on)continue;const a=this.tex(it.name+'.jpg'),z=this.tex(it.name+'_z.jpg');if(!a.ok||!z.ok)continue;const r=it.cv.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50||!r.width)continue;
      const d=Math.min(devicePixelRatio||1,1.5),w=Math.min(1600,Math.round(it.cv.clientWidth*d)),h=Math.round(w*it.cv.clientHeight/it.cv.clientWidth);if(it.cv.width!==w||it.cv.height!==h){it.cv.width=w;it.cv.height=h}if(this.c.width<w||this.c.height<h){this.c.width=Math.max(w,this.c.width);this.c.height=Math.max(h,this.c.height)}
      it.re=Math.min(1,it.re+dt*.62);const mid=((r.top+r.height/2)/innerHeight-.5),k=1-Math.exp(-dt*5);it.sx+=((it.hov?it.mx*1.5:gx)-it.sx)*k;it.sy+=((it.hov?it.my*1.5:gy)-it.sy)*k;const dr=this.calm?0:1;
      g.viewport(0,this.c.height-h,w,h);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,a.t);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,z.t);const ar=w/h;g.uniform2f(this.u.cr,ar>a.a?1:ar/a.a,ar>a.a?a.a/ar:1);g.uniform2f(this.u.o,(it.sx*.055+dr*Math.sin(t*.45)*.022),(-it.sy*.04+dr*Math.cos(t*.37)*.012+mid*.05));g.uniform1f(this.u.t,dr*t);g.uniform1f(this.u.re,this.calm?1:it.re);g.uniform1f(this.u.zoom,it.zoom+(1-it.re)*.18);g.drawArrays(g.TRIANGLES,0,3);
      it.x.drawImage(this.c,0,0,w,h,0,0,w,h)}}
}
