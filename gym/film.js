(()=>{'use strict';
 const section=document.querySelector('.opening'), screen=document.querySelector('#opening-cinema');
 if(!section||!screen)return;
 const ctx=screen.getContext('2d',{alpha:false}), reduce=matchMedia('(prefers-reduced-motion: reduce)');
 if(!ctx)return;
 const W=720,H=405,N=36,PACK=6,COLS=3;
 const slots=new Array(Math.ceil(N/PACK));
 let dpr=1,cw=1,ch=1,begun=false,clock=0,raf=0,shown=-1,lastScroll=NaN,stopped=false,alive=false,takeover=0;
 const clamp=n=>Math.max(0,Math.min(n,1));
 const ease=x=>x*x*(3-2*x);
 const motionStart=()=>{
   if(begun||reduce.matches)return;
   begun=true; const load=(i,cb)=>{
     const pic=new Image();pic.decoding='async';pic.onload=()=>{slots[i]=pic;cb?.();wake();};
     pic.onerror=()=>{slots[i]=false;};pic.src='film/reveal-'+i+'.webp';
   };
   load(0,()=>{clock=performance.now();alive=true;for(let i=1;i<slots.length;i++)load(i);wake();});
 };
 function getFrame(index){return slots[(index/PACK)|0]||null;}
 function fitImage(i,o=1){
  let atlas=getFrame(i);if(!atlas)return false;
  const tile=i%PACK,x=(tile%COLS)*W,y=Math.floor(tile/COLS)*H,sc=Math.max(cw/W,ch/H),dw=W*sc,dh=H*sc;
  ctx.globalAlpha=o;ctx.drawImage(atlas,x,y,W,H,(cw-dw)*(cw<700?.58:.57),(ch-dh)*.51,dw,dh);ctx.globalAlpha=1;
  return true;
 }
 function render(t){
  raf=0;
  if(reduce.matches){section.classList.remove('film-live');alive=false;return;}
  if(!begun||!slots[0])return;
  const r=section.getBoundingClientRect();if(r.bottom<=0||r.top>=innerHeight)return;
  if(Number.isNaN(lastScroll))lastScroll=scrollY;
  if(!stopped&&(Math.abs(scrollY-lastScroll)>5||scrollY>20)){takeover=scrollY>r.height*.18?0:Math.min(.20,Math.max(0,t-clock)/10300);stopped=true;alive=false;}
  const scroll=clamp(-r.top/Math.max(1,r.height*.94));
  const intro=stopped?.2:Math.min(.2,Math.max(0,t-clock)/10300);
  const p=stopped?takeover+(1-takeover)*(.62*ease(scroll)+.38*scroll):intro;
  const f=clamp(p)*(N-1),i=Math.floor(f),j=Math.min(N-1,i+1);
  let a=i;while(a>0&&!getFrame(a))a--;let blend=i===a&&getFrame(j)&&i!==j?f-i:0;
  let key=a*100+Math.floor(blend*95);
  if(key!==shown){
    if(fitImage(a)){
     if(blend>.01)fitImage(j,blend);
     section.classList.add('film-live');screen.dataset.frame=String(Math.round(f));screen.dataset.visibleFrame=String(a);shown=key;
    }
  }
  section.style.setProperty('--film-progress',String(p));section.style.setProperty('--film-shift',(scroll*24).toFixed(1)+'px');
  if(alive&&intro<.2)wake();else alive=false;
 }
 function wake(){if(!raf)raf=requestAnimationFrame(render);}
 function size(){let r=screen.getBoundingClientRect();cw=r.width;ch=r.height;dpr=Math.min(1.55,devicePixelRatio||1);screen.width=Math.max(1,Math.round(cw*dpr));screen.height=Math.max(1,Math.round(ch*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);shown=-1;wake();}
 addEventListener('scroll',wake,{passive:true});addEventListener('resize',size,{passive:true});reduce.addEventListener('change',()=>{motionStart();wake();});
 if('ResizeObserver' in window)new ResizeObserver(size).observe(section);size();
 if('IntersectionObserver' in window){let io=new IntersectionObserver(([e])=>{if(e.isIntersecting){motionStart();wake();}},{rootMargin:'0px'});io.observe(section);}else motionStart();
})();
