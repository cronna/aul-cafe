(()=>{
 'use strict';
 const preference=matchMedia('(prefers-reduced-motion: reduce)'),channels=new WeakMap(),running=new Set();
 const ease='cubic-bezier(.22,1,.36,1)';
 function cancel(el,key='main'){channels.get(el)?.get(key)?.cancel();}
 function play(el,frames,options={},key='main'){
  if(!el)return Promise.resolve();cancel(el,key);if(preference.matches)return Promise.resolve();
  const animation=el.animate(frames,{duration:300,easing:ease,...options});
  if(!channels.has(el))channels.set(el,new Map());channels.get(el).set(key,animation);running.add(animation);
  return animation.finished.catch(()=>{}).finally(()=>{running.delete(animation);if(channels.get(el)?.get(key)===animation)channels.get(el).delete(key);});
 }
 function enter(el,distance=10,duration=300){return play(el,[{opacity:0,transform:`translate3d(0,${distance}px,0)`},{opacity:1,transform:'translate3d(0,0,0)'}],{duration});}
 const visibility=new WeakMap();
 function presence(el,visible,distance=12){
  if(!el)return;const stamp={};visibility.set(el,stamp);const wasHidden=el.hidden,opacity=wasHidden?0:getComputedStyle(el).opacity;
  cancel(el,'presence');if(visible){el.hidden=false;if(wasHidden||opacity<1)return play(el,[{opacity,transform:`translateY(${wasHidden?distance:0}px)`},{opacity:1,transform:'translateY(0)'}],{duration:340},'presence');}
  else if(!wasHidden){return play(el,[{opacity},{opacity:0,transform:`translateY(${distance}px)`}],{duration:190},'presence').then(()=>{if(visibility.get(el)===stamp)el.hidden=true;});}
 }
 function number(el,value){if(!el||el.textContent===String(value))return;const previous=el.textContent;el.textContent=value;const down=Number(String(value).replace(/\D/g,''))<Number(previous.replace(/\D/g,''));play(el,[{opacity:.25,transform:`translateY(${down?-7:7}px)`},{opacity:1,transform:'translateY(0)'}],{duration:240},'number');}
 function measure(el){if(!el||el.hidden||!el.getClientRects().length)return null;return {height:el.getBoundingClientRect().height,children:new Map([...el.children].filter(c=>!c.hidden).map(c=>[c,c.getBoundingClientRect()]))};}
 const layouts=new WeakMap();
 function reflow(el,before){
  if(!el||!before)return;cancel(el,'layout');el.style.overflow='';if(preference.matches||!el.getClientRects().length)return;
  [...el.children].forEach(c=>{cancel(c,'layout');cancel(c);});const after=el.getBoundingClientRect(),stamp={};layouts.set(el,stamp);
  if(Math.abs(before.height-after.height)>1){el.style.overflow='clip';play(el,[{height:before.height+'px'},{height:after.height+'px'}],{duration:320},'layout').then(()=>{if(layouts.get(el)===stamp)el.style.overflow='';});}
  [...el.children].filter(c=>!c.hidden).forEach((c,index)=>{const next=c.getBoundingClientRect(),prev=before.children.get(c);if(prev){const dy=prev.top-next.top,dx=prev.left-next.left;if(Math.abs(dy)>1||Math.abs(dx)>1)play(c,[{transform:`translate(${dx}px,${dy}px)`},{transform:'translate(0,0)'}],{duration:320},'layout');}else enter(c,12,300+Math.min(index*22,88));});
 }
 function layout(el,mutate){const before=measure(el);cancel(el,'layout');mutate();reflow(el,before);}
 preference.addEventListener('change',()=>{if(preference.matches)for(const animation of [...running])animation.finish();});
 window.AulMotion={play,enter,presence,number,measure,reflow,layout,cancel,preference};
})();
