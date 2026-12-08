(()=>{'use strict';
const stage=document.getElementById('lift'),cv=document.getElementById('liftCanvas'),ctx=cv?.getContext('2d',{alpha:true});if(!stage||!ctx)return;
const labels=['01 / SET YOUR POSITION','02 / CONTROL THE DESCENT','03 / DRIVE THE BAR UP','04 / RACK WITH CONTROL'], captions=['Get set.','Lower with control.','Drive through.','Finish the rep.'];const nodes=[...stage.querySelectorAll('[data-pose]')], desc=document.getElementById('liftPose'), meter=document.getElementById('liftMeter'), note=document.getElementById('liftCaption');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let w=0,h=0,dpr=1,raf=0,shown=-1,forced=null;
const palette={iron:'#262720',bright:'#5b5a47',dim:'#111310',lime:'#e8eea2'};
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function smooth(v){return v*v*(3-2*v);}
function motion(p){const marks=[[0,.38],[.17,.52],[.45,-.54],[.76,.84],[1,.40]];for(let i=1;i<marks.length;i++)if(p<=marks[i][0]){const [x,a]=marks[i-1],[y,b]=marks[i];return a+(b-a)*smooth((p-x)/(y-x));}return .40;}
function render(){
 raf=0;if(!w||!h)return;const rect=stage.getBoundingClientRect(), range=Math.max(1,stage.offsetHeight-window.innerHeight*.78), s=forced??(reduced?0:clamp((window.innerHeight*.14-rect.top)/range,0,1));
 const cuts=[.18,.46,.80], i=s<cuts[0]?0:s<cuts[1]?1:s<cuts[2]?2:3;
 if(i!==shown){desc.textContent=labels[i];note.textContent=captions[i];nodes.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));shown=i;}
 meter.style.transform='scaleX('+s.toFixed(3)+')';
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const sc=Math.min(w*.175,h*.43), angle=-.51+.80*s, pitch=.22-.09*s, cx=w*.52, cy=h*.50;
 const cyaw=Math.cos(angle), syaw=Math.sin(angle), cp=Math.cos(pitch), sp=Math.sin(pitch);
 function project(x,y,z){const u=x*cyaw+z*syaw,k=z*cyaw-x*syaw; const v=y*cp-k*sp, zz=k*cp+y*sp;const f=5.7/(5.7+zz);return [cx+u*sc*f,cy-v*sc*f,zz];}
 function path(a){ctx.beginPath();for(let j=0;j<a.length;j++)j?ctx.lineTo(a[j][0],a[j][1]):ctx.moveTo(a[j][0],a[j][1]);}
 function ln(a,b,color,weight=1){path([project(...a),project(...b)]);ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke();}
 let glow=ctx.createRadialGradient(cx,cy*.67,0,cx,cy*.9,w*.61);glow.addColorStop(0,'#b0ad6134');glow.addColorStop(.7,'#383d1f16');glow.addColorStop(1,'#0000');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 for(let j=-5;j<=5;j++){ln([j*.58,-.93,-2.6],[j*.58,-.93,2.4],'#9fa17625');ln([-3,-.93,j*.48],[3,-.93,j*.48],'#9fa17625');}
 for(const x of [-1.78,1.78]){ln([x,-.93,.65],[x,1.28,.65],'#aaad7e49',2);ln([x,-.93,.65],[x,-.93,-.68],'#aaad7e42',2);ln([x,.31,.65],[x,.31,.43],'#e8eea287',2);}
 ln([-1.78,1.28,.65],[1.78,1.28,.65],'#aaad7e38',2);ln([-2.6,-.92,-.35],[2.6,-.92,-.35],'#e8eea272',1);
 const y=motion(s), z=-.22, hollow=[];
 function addCylinder(x0,x1,r,type){
  const N=42, faces=[];
  function pt(x,i){const a=i/N*Math.PI*2;return project(x,y+Math.cos(a)*r,z+Math.sin(a)*r);}
  const A=Array.from({length:N},(_,i)=>pt(x0,i)),B=Array.from({length:N},(_,i)=>pt(x1,i));
  function add(points,fill,stroke){hollow.push({points,fill,stroke,depth:points.reduce((sum,p)=>sum+p[2],0)/points.length});}
  for(let i=0;i<N;i++){const k=(i+1)%N,l=(Math.cos(i/N*6.283-.48)+1)*.5,b=type==='shaft'?74+Math.round(l*97):27+Math.round(l*49);add([A[i],A[k],B[k],B[i]],'rgb('+b+','+(b+1)+','+(b-9)+')',null);}
  add(A,type==='shaft'?'#9c9b80':'#24251d','#747452');add(B,type==='shaft'?'#aead92':'#25261d','#777650');
  if(type==='plate'){for(const x of [x0-.002,x1+.002]){for(const rr of [r*.79,r*.64,r*.24]){const pts=Array.from({length:N+1},(_,i)=>{const a=i/N*Math.PI*2;return project(x,y+Math.cos(a)*rr,z+Math.sin(a)*rr);});hollow.push({points:pts,fill:null,stroke:rr===r*.79?'#b1af79':'#747450',depth:pts.reduce((sum,p)=>sum+p[2],0)/pts.length+(x<x0?.008:-.008)});}}}
 }
 addCylinder(-2.32,2.32,.047,'shaft');
 for(const sign of [-1,1]){for(let j=0;j<3;j++){const a=sign*(1.40+j*.14),b=a+sign*.105;addCylinder(Math.min(a,b),Math.max(a,b),.48-j*.035,'plate');}const a=sign*1.87,b=sign*2.18;addCylinder(Math.min(a,b),Math.max(a,b),.07,'shaft');}
 hollow.sort((a,b)=>b.depth-a.depth);for(const o of hollow){path(o.points);if(o.fill){ctx.closePath();ctx.fillStyle=o.fill;ctx.fill();}if(o.stroke){ctx.strokeStyle=o.stroke;ctx.lineWidth=o.fill?1.0:1.3;ctx.stroke();}}
 if(!reduced){for(let k=0;k<42;k++){const x=((k*233.21)%w),v=((k*71.77+s*34)%h);ctx.fillStyle=k%5===0?'#e8eea267':'#e8eea231';ctx.fillRect(x,v,k%5===0?2:1,k%5===0?2:1);}}
}
function draw(){if(!raf)raf=requestAnimationFrame(render);}
function resize(){const box=cv.getBoundingClientRect();w=box.width;h=box.height;dpr=Math.min(window.devicePixelRatio||1,1.55);cv.width=Math.max(1,w*dpr);cv.height=Math.max(1,h*dpr);draw();}
if('ResizeObserver'in window)new ResizeObserver(resize).observe(cv);else window.addEventListener('resize',resize);
window.addEventListener('scroll',()=>{forced=null;draw();},{passive:true});
nodes.forEach((b,n)=>b.addEventListener('click',()=>{forced=[0,.43,.74,.97][n];draw();}));resize();
})();
