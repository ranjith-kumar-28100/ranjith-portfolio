// Makes public/avatar.webp and public/faces.webp from public/Codeman_RKG.png. Needs: npm install sharp
// Each row is one expression, going from neutral (left) to full (right). The drawing itself is bent, so the style stays the same.
import path from 'node:path';import{pathToFileURL}from'node:url';
const root=path.resolve(import.meta.dirname,'..'),{default:sharp}=await import(process.env.SHARP?pathToFileURL(process.env.SHARP).href:'sharp');
const X0=430,Y0=270,W=380,H=370,COLS=6,SCALE=.6,src=root+'/public/Codeman_RKG.png';
const ROWS=[ // s: smile (corners up), open: mouth gap in pixels, l/r: lift of each eyebrow, tilt: inner ends up, side: one-sided smile
  {s:.7,open:0,l:2,r:2},{s:.75,open:0,l:8,r:8},{s:.3,open:8,l:2,r:2},{s:.1,open:0,l:-4,r:13,side:.7},{s:-.95,open:0,l:1,r:1,tilt:9}];
const{data,info}=await sharp(src).removeAlpha().raw().toBuffer({resolveWithObject:true}),N=info.width;
const LIP=[[552,537],[570,541],[600,543],[630,545],[660,540],[690,536],[712,530]];
const lip=x=>{if(x<=552)return 537;for(let i=1;i<LIP.length;i++)if(x<=LIP[i][0]){const[a,b]=LIP[i-1],[c,d]=LIP[i];return b+(d-b)*(x-a)/(c-a)}return 530};
const px=(x,y,c)=>{const a=x|0,b=y|0,u=x-a,v=y-b,p=(i,j)=>data[(j*N+i)*3+c];return(p(a,b)*(1-u)+p(a+1,b)*u)*(1-v)+(p(a,b+1)*(1-u)+p(a+1,b+1)*u)*v};
const g=v=>Math.exp(-v*v);
function frame(m,k){
  const o=Buffer.alloc(W*H*4);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const x=X0+i,y=Y0+j,t=(x-632)/80,near=g((y-540)/46)*g(Math.max(0,Math.abs(t)-1)/.42);
    const s=k*(m.s+(m.side||0)*Math.max(0,t));let sx=x-s*7*Math.max(-1.2,Math.min(1.2,t))*near,sy=y+s*(15*Math.min(1.5,t*t)-4)*near;
    for(const[cx,cy,up,dir]of[[525,336,m.l,1],[715,330,m.r,-1]]){const d=(x-cx)/80,lift=k*(up+(m.tilt||0)*d*dir);sy+=lift*Math.exp(-(d**4))*g((y-cy)/(y>cy?17:36))}
    const gap=k*m.open*Math.max(0,1-((sx-632)/72)**2)**.6,d=sy-lip(sx);let c;
    if(gap>1&&d>0&&d<gap){const e=Math.min(d,gap-d);c=e<1.6?[74,18,24]:d<gap*.55?[255,249,243]:[120,32,42]}
    else{if(d>=gap&&gap>0)sy-=gap*g((d-gap)/42);c=[0,1,2].map(q=>px(sx,sy,q))}
    const q=(j*W+i)*4;o[q]=c[0];o[q+1]=c[1];o[q+2]=c[2];o[q+3]=255*Math.min(1,Math.min(i,j,W-1-i,H-1-j)/12);
  }
  return o;
}
const w=Math.round(W*SCALE),h=Math.round(H*SCALE),tiles=await Promise.all(ROWS.flatMap((m,r)=>Array.from({length:COLS},async(_,c)=>({left:c*w,top:r*h,input:await sharp(frame(m,c/(COLS-1)),{raw:{width:W,height:H,channels:4}}).resize(w,h).png().toBuffer()}))));
await sharp({create:{width:w*COLS,height:h*ROWS.length,channels:4,background:'#0000'}}).composite(tiles).webp({quality:72,alphaQuality:60,effort:6}).toFile(root+'/public/faces.webp');
await sharp(src).resize(800,800).webp({quality:86}).toFile(root+'/public/avatar.webp');
