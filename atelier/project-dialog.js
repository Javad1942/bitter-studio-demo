const trigger=document.querySelector('.footer-cta');
const panel=document.querySelector('.project-dialog');
const frame=panel.querySelector('iframe');
const close=panel.querySelector('button');
const ring=trigger.querySelector('rect');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const endpoint=new URL(trigger.href);
if(location.hostname==='javad1942.github.io')endpoint.href='https://bitterstudio.ir/order.html?plan=custom';
panel.querySelector('.standalone-order').href=endpoint;
endpoint.searchParams.set('view','atelier');
let busy=false;
if(typeof panel.showModal==='function'){
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.addEventListener('click',async event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(busy||panel.open)return;
    busy=true;
    try{
      if(!frame.hasAttribute('src'))frame.src=endpoint;
      if(!reduced.matches){
        await ring.animate([{strokeDashoffset:1,opacity:1},{strokeDashoffset:0,opacity:1}],{duration:420,easing:'ease-in-out'}).finished;
      }
      const from=trigger.getBoundingClientRect();
      panel.showModal();
      if(!reduced.matches){
        const to=panel.getBoundingClientRect();
        const dx=from.x+from.width/2-to.x-to.width/2,dy=from.y+from.height/2-to.y-to.height/2;
        panel.animate([{transform:`translate(${dx}px,${dy}px) scale(${from.width/to.width},${from.height/to.height})`,borderRadius:'80px'},{transform:'none',borderRadius:'24px'}],{duration:490,easing:'cubic-bezier(.22,1,.36,1)'});
        for(const el of panel.children)el.animate([{opacity:0,offset:0},{opacity:0,offset:.34},{opacity:1}],{duration:490});
      }
    }finally{busy=false;}
  });
}
close.addEventListener('click',()=>panel.close());
panel.addEventListener('close',()=>trigger.focus({preventScroll:true}));

