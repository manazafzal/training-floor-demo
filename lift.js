(()=>{'use strict';
const stage=document.getElementById('lift'),cv=document.getElementById('liftCanvas'),ctx=cv?.getContext('2d',{alpha:true});if(!stage||!ctx)return;
const labels=['01 / SET YOUR POSITION','02 / CONTROL THE DESCENT','03 / DRIVE THE BAR UP','04 / RACK WITH CONTROL'], captions=['Get set.','Lower with control.','Drive through.','Finish the rep.'];const nodes=[...stage.querySelectorAll('[data-pose]')], desc=document.getElementById('liftPose'), meter=document.getElementById('liftMeter'), note=document.getElementById('liftCaption');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const scrub=document.getElementById('liftScrub'), plates=[...stage.querySelectorAll('[data-plates]')], hero=document.getElementById('hero');
let plateCount=3, orbit=0, drag=null, lastScroll=window.scrollY, entranceRAF=0;
const trace=document.getElementById('traceLine'),dot=document.getElementById('traceDot'),counter=document.getElementById('liftCounter');const traceLen=trace?.getTotalLength?.()??0;
const customCamera=(amount)=>{orbit=clamp(orbit+amount,-1.1,1.1);draw();};
if(!reduced&&hero){
 const refreshEntrance=()=>{entranceRAF=0;const b=hero.getBoundingClientRect(), p=clamp(-b.top/Math.max(1,b.height),0,1);if(b.bottom>0){hero.style.setProperty('--entry', p*60+'px');hero.style.setProperty('--transit',p.toFixed(3));}};
 window.addEventListener('scroll',()=>{if(!entranceRAF)entranceRAF=requestAnimationFrame(refreshEntrance);},{passive:true});
 hero.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const b=hero.getBoundingClientRect();hero.style.setProperty('--px',((e.clientX-b.left)/b.width-.5)*24+'px');hero.style.setProperty('--py',((e.clientY-b.top)/b.height-.5)*16+'px');},{passive:true});
 hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--px','0px');hero.style.setProperty('--py','0px');});
 if('IntersectionObserver'in window){document.documentElement.classList.add('motion-ready');const observer=new IntersectionObserver((entries)=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('in-view');observer.unobserve(e.target);}}, {threshold:.12});document.querySelectorAll('.reveal-motion').forEach(e=>observer.observe(e));}
}
let w=0,h=0,dpr=1,raf=0,shown=-1,forced=null;
const palette={iron:'#262720',bright:'#5b5a47',dim:'#111310',lime:'#ffd548'};
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function smooth(v){return v*v*(3-2*v);}
function motion(p){const marks=[[0,.38],[.17,.52],[.45,-.54],[.76,.84],[1,.40]];for(let i=1;i<marks.length;i++)if(p<=marks[i][0]){const [x,a]=marks[i-1],[y,b]=marks[i];return a+(b-a)*smooth((p-x)/(y-x));}return .40;}
function render(){
 raf=0;if(!w||!h)return;const rect=stage.getBoundingClientRect();if(rect.bottom<0||rect.top>window.innerHeight)return;const range=Math.max(1,stage.offsetHeight-window.innerHeight*.78), s=forced??(reduced?0:clamp((window.innerHeight*.14-rect.top)/range,0,1));
 const cuts=[.19,.51,.86], i=s<cuts[0]?0:s<cuts[1]?1:s<cuts[2]?2:3;
 if(i!==shown){if(counter)counter.textContent=String(i+1).padStart(2,'0');desc.textContent=labels[i];note.textContent=captions[i];nodes.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));shown=i;}
 meter.style.transform='scaleX('+s.toFixed(3)+')';
 if(trace&&dot&&traceLen){trace.style.strokeDasharray='100';trace.style.strokeDashoffset=100-s*100;const point=trace.getPointAtLength(s*traceLen);dot.setAttribute('cx',point.x);dot.setAttribute('cy',point.y);}
 if(!reduced)stage.style.setProperty('--sweep',(-105+220*s)+'%');
if(scrub&&document.activeElement!==scrub)scrub.value=Math.round(s*100);
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const sc=Math.min(w*.182,h*.43), angle=-.59+1.08*s+orbit, pitch=.23-.12*s, cx=w*.53, cy=h*.51;
 const cyaw=Math.cos(angle), syaw=Math.sin(angle), cp=Math.cos(pitch), sp=Math.sin(pitch);
 function project(x,y,z){const u=x*cyaw+z*syaw,k=z*cyaw-x*syaw; const v=y*cp-k*sp, zz=k*cp+y*sp;const f=5.7/(5.7+zz);return [cx+u*sc*f,cy-v*sc*f,zz];}
 function path(a){ctx.beginPath();for(let j=0;j<a.length;j++)j?ctx.lineTo(a[j][0],a[j][1]):ctx.moveTo(a[j][0],a[j][1]);}
 function ln(a,b,color,weight=1){path([project(...a),project(...b)]);ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke();}
 let glow=ctx.createRadialGradient(cx,cy*.67,0,cx,cy*.9,w*.61);glow.addColorStop(0,'#e8aa4b43');glow.addColorStop(.7,'#3f322215');glow.addColorStop(1,'#0000');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 for(let j=-5;j<=5;j++){ln([j*.58,-.93,-2.6],[j*.58,-.93,2.4],'#a29b7829');ln([-3,-.93,j*.48],[3,-.93,j*.48],'#a29b7829');}
 for(const x of [-1.78,1.78]){ln([x,-.93,.65],[x,1.28,.65],'#aaad7e49',2);ln([x,-.93,.65],[x,-.93,-.68],'#aaad7e42',2);ln([x,.31,.65],[x,.31,.43],'#ffd54887',2);}
 ln([-1.78,1.28,.65],[1.78,1.28,.65],'#aaad7e38',2);ln([-2.6,-.92,-.35],[2.6,-.92,-.35],'#ffd54872',1);
 const y=motion(s), z=-.22, hollow=[];
 const shadow=project(0,-.92,z), shadowW=Math.max(8,sc*1.25);ctx.save();ctx.translate(shadow[0],shadow[1]);ctx.scale(1,.24);let puddle=ctx.createRadialGradient(0,0,0,0,0,shadowW);puddle.addColorStop(0,'#0009');puddle.addColorStop(1,'#0000');ctx.fillStyle=puddle;ctx.fillRect(-shadowW,-shadowW,shadowW*2,shadowW*2);ctx.restore();
 const bench=[project(-.31,-.47,-.98),project(.31,-.47,-.98),project(.31,-.47,1.44),project(-.31,-.47,1.44)];path(bench);ctx.closePath();ctx.fillStyle='#22211a';ctx.fill();ctx.strokeStyle='#8b744d8e';ctx.lineWidth=1.5;ctx.stroke();for(const bz of [-.76,1.25])ln([0,-.48,bz],[0,-.93,bz],'#8c79576d',2);

 function addCylinder(x0,x1,r,type){
  const N=w<600?30:42;
  function pt(x,i){const a=i/N*Math.PI*2;return project(x,y+Math.cos(a)*r,z+Math.sin(a)*r);}
  const A=Array.from({length:N},(_,i)=>pt(x0,i)),B=Array.from({length:N},(_,i)=>pt(x1,i));
  function add(points,fill,stroke){hollow.push({points,fill,stroke,depth:points.reduce((sum,p)=>sum+p[2],0)/points.length});}
  for(let i=0;i<N;i++){const k=(i+1)%N,l=(Math.cos(i/N*6.283-.48)+1)*.5,b=type==='shaft'?74+Math.round(l*97):27+Math.round(l*49);add([A[i],A[k],B[k],B[i]],'rgb('+b+','+(b+1)+','+(b-9)+')',null);}
  add(A,type==='shaft'?'#9c9b80':'#24251d','#747452');add(B,type==='shaft'?'#aead92':'#25261d','#777650');
  if(type==='plate'){for(const x of [x0-.002,x1+.002]){for(const rr of [r*.79,r*.64,r*.24]){const pts=Array.from({length:N+1},(_,i)=>{const a=i/N*Math.PI*2;return project(x,y+Math.cos(a)*rr,z+Math.sin(a)*rr);});hollow.push({points:pts,fill:null,stroke:rr===r*.79?'#c9a765':'#747450',depth:pts.reduce((sum,p)=>sum+p[2],0)/pts.length+(x<x0?.008:-.008)});}}}
 }
 addCylinder(-2.32,2.32,.047,'shaft');
 for(const sign of [-1,1]){for(let j=0;j<plateCount;j++){const a=sign*(1.40+j*.14),b=a+sign*.105;addCylinder(Math.min(a,b),Math.max(a,b),.48-j*.035,'plate');}const a=sign*1.87,b=sign*2.18;addCylinder(Math.min(a,b),Math.max(a,b),.07,'shaft');}
 hollow.sort((a,b)=>b.depth-a.depth);for(const o of hollow){path(o.points);if(o.fill){ctx.closePath();ctx.fillStyle=o.fill;ctx.fill();}if(o.stroke){ctx.strokeStyle=o.stroke;ctx.lineWidth=o.fill?1.0:1.3;ctx.stroke();}}
 if(!reduced){for(let k=0;k<42;k++){const x=((k*233.21)%w),v=((k*71.77+s*34)%h);ctx.fillStyle=k%5===0?'#ffd54867':'#ffd54831';ctx.fillRect(x,v,k%5===0?2:1,k%5===0?2:1);}}
}
function draw(){if(!raf)raf=requestAnimationFrame(render);}
function resize(){const box=cv.getBoundingClientRect();w=box.width;h=box.height;dpr=Math.min(window.devicePixelRatio||1,1.55);cv.width=Math.max(1,w*dpr);cv.height=Math.max(1,h*dpr);draw();}
if('ResizeObserver'in window)new ResizeObserver(resize).observe(cv);else window.addEventListener('resize',resize);
window.addEventListener('scroll',()=>{const y=window.scrollY;if(Math.abs(y-lastScroll)>1){forced=null;lastScroll=y;}draw();},{passive:true});
scrub?.addEventListener('input',()=>{forced=Number(scrub.value)/100;draw();});
plates.forEach(b=>b.addEventListener('click',()=>{plateCount=Number(b.dataset.plates);plates.forEach(ch=>ch.setAttribute('aria-pressed',String(ch===b)));draw();}));
document.getElementById('orbitLeft')?.addEventListener('click',()=>customCamera(-.30));
document.getElementById('orbitRight')?.addEventListener('click',()=>customCamera(.30));
document.getElementById('orbitReset')?.addEventListener('click',()=>{orbit=0;draw();});
cv.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,offset:orbit,engaged:e.pointerType==='mouse'};if(drag.engaged){cv.setPointerCapture?.(e.pointerId);cv.classList.add('is-drag');}});
cv.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.engaged){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){drag=null;return;}if(Math.abs(dx)<12)return;drag.engaged=true;cv.setPointerCapture?.(e.pointerId);cv.classList.add('is-drag');}orbit=clamp(drag.offset+dx/180,-1.1,1.1);draw();});
const drop=e=>{if(drag?.id===e.pointerId){drag=null;cv.classList.remove('is-drag');}};
cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);cv.addEventListener('lostpointercapture',drop);
nodes.forEach((b,n)=>b.addEventListener('click',()=>{forced=[0,.43,.76,.98][n];draw();}));resize();
})();
