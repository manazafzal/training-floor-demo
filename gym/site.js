(()=>{'use strict';
const q=s=>document.querySelector(s), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const moving=[...document.querySelectorAll('[data-camera]')],h=q('.opening'),rules=[...document.querySelectorAll('.rule')];const clamp=n=>Math.min(1,Math.max(0,n));let raf=0;
function set(e,k,x){e.style.setProperty('--'+k,String(x))}
function draw(){
 raf=0;const vh=innerHeight,still=reduced.matches;
 for(const e of moving){const r=e.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)continue;const p=clamp((vh-r.top)/(vh+r.height));set(e,'dy',(still?0:(p-.5)*72)+'px');set(e,'zoom',still?1:1.025+p*.075);}
 if(h){const r=h.getBoundingClientRect(),p=still?0:clamp(-r.top/Math.max(1,r.height*.78)),m=p*p*(3-2*p);set(h,'maskx',m*78+'%');set(h,'masky',m*108+'%');set(h,'masko',m*.91);set(h,'trace',p);}
 for(const e of rules){const r=e.getBoundingClientRect();set(e,'reveal',still?1:clamp((vh-r.top)/(vh*.52)));}
}
function wake(){if(!raf)raf=requestAnimationFrame(draw)}
addEventListener('scroll',wake,{passive:true});addEventListener('resize',wake,{passive:true});reduced.addEventListener('change',wake);wake();
const f=q('#draft-form');if(!f)return;
const params=new URLSearchParams(location.search);const g=q('#goal'),time=q('#time'),msg=q('#draft'),status=q('#draft-status'),copy=q('#copy');
const plans={'start':'Getting started','strength':'Building strength','return':'Returning to training'};const key=params.get('goal');if(Object.hasOwn(plans,key))g.value=key;
function update(){
 msg.value='Hi, I’d like to ask about personal coaching in Vyttila. My focus is '+plans[g.value].toLowerCase()+'. '+(time.value==='flex'?'My timing is flexible.':'I usually prefer '+time.value+'.')+' Could you tell me what a first session involves, and the current availability and fees?';
 status.textContent='Preview only. No data is sent or stored.';
}
f.addEventListener('change',update);f.addEventListener('submit',e=>e.preventDefault());
copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(msg.value);status.textContent='Draft copied. Nothing was sent.'}catch{msg.focus();msg.select();status.textContent='Select and copy the draft. Nothing was sent.'}});
update();
})();
