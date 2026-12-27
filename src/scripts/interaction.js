// The static SVGs are also the resting state. No frames run between gestures.
(() => {
 const W=384,H=156, reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const bell=t=>Math.exp(-t*t);
 const point=x=>Math.round(100*x)/100;

 function ringArtist(svg){
   const rings=Array.from(svg.querySelectorAll('ellipse'),el=>{
     const original=el.getAttribute('transform');
     const [x,y,a]=original.match(/-?[\d.]+/g).map(Number);
     const rx=+el.getAttribute('rx'),ry=+el.getAttribute('ry');
     return {el,x,y,a,rx,ry,original,weight:Math.min(1,x/70,(W-x)/70)};
   });
   function paint(x,y,pressure,age,origin){
     for(const c of rings){
       const u=(c.x-x)/58,local=bell(u)*pressure;
       // A travelling pulse moves out from a tap while nearby rings follow the pointer.
       const d=(Math.abs(c.x-origin)-age*344)/42;
       const pulse=age<1.14?bell(d)*Math.cos(2.25*d)*(1-age/1.14)**1.35:0;
       const bend=local*clamp(.41*(y-H/2)-10,-32,22)+pulse*19;
       const a=c.a+c.weight*(local*(34+22*u)+pulse*24);
       const theta=a*Math.PI/180;
       const edgeX=Math.hypot(c.rx*Math.cos(theta),c.ry*Math.sin(theta))+1;
       const edgeY=Math.hypot(c.rx*Math.sin(theta),c.ry*Math.cos(theta))+1;
       const px=clamp(c.x+3*u*local,edgeX,W-edgeX);
       const py=clamp(c.y+c.weight*bend,edgeY,H-edgeY);
       c.el.setAttribute('transform','translate('+point(px)+' '+point(py)+') rotate('+point(a)+')');
     }
   }
   return {paint,reset(){for(const c of rings)c.el.setAttribute('transform',c.original)}};
 }

 function latticeArtist(svg){
   // Keep the real height of each contour, so the bottom layer stays planted.
   const slices=Array.from(svg.querySelectorAll('path'),el=>{
     const original=el.getAttribute('d');
     const lines=original.split('M').slice(1).map(s=>Float32Array.from(s.trim().split(/\s+/),Number));
     return {el,original,lines,z:Number(el.dataset.z)};
   });
   const forces=new Float32Array(W+1);
   function paint(x,y,pressure){
     const reach=72+.20*y;
     for(let j=0;j<=W;j++)forces[j]=pressure*bell((j-x)/reach);
     for(const {el,z,lines} of slices){
       if(!z)continue;
       let shape='';
       const bend=36*z,spread=.13*Math.sin(2.32*z);
       for(const line of lines){
         shape+='M';
         for(let i=0;i<line.length;i+=2){
           const u=line[i],v=line[i+1],j=Math.floor(u);
           const f=forces[j]+(forces[j+1]-forces[j])*(u-j);
           const edge=Math.min(1,(u-1.5)/26,(W-1.5-u)/26);
           const px=u+(u-x)*f*spread*edge;
           const py=v+bend*f;
           shape+=point(px)+' '+point(py)+' ';
         }
       }
       el.setAttribute('d',shape);
     }
   }
   return {paint,reset(){for(const c of slices)c.el.setAttribute('d',c.original)}};
 }

 function attach(button){
   const svg=button.querySelector('svg');
   const rings=svg.classList.contains('rings');
   const artist=rings?ringArtist(svg):latticeArtist(svg);
   let x=W/2,y=H/2,tx=x,ty=y,force=0,speed=0;
   let held=null,over=false,keyboard=false,holdUntil=0,pulse=-Infinity,origin=x;
   let frame=0,previous=0;
   function schedule(){
     if(!frame)frame=requestAnimationFrame(tick);
   }
   function reset(){
     cancelAnimationFrame(frame);
     frame=previous=force=speed=holdUntil=0;over=keyboard=false;
     held=null;pulse=-Infinity;
     artist.reset();
   }
   function tick(now){
     frame=0;
     if(document.hidden||document.body.classList.contains('show-figures')||!button.getClientRects().length){reset();return}
     const dt=previous?clamp((now-previous)/1000,.001,.04):.016;
     previous=now;
     const pressing=held!==null||keyboard||now<holdUntil;
     const target=pressing ? 1 : over ? (rings ? .53 : .26) : 0;
     const age=(now-pulse)/1000;
     if(reduced.matches){
       if(target)artist.paint(tx,ty,target*.58,Infinity,origin);else artist.reset();
       if(!keyboard&&held===null&&pressing)schedule();
       return;
     }
     const blend=1-Math.exp(-dt*24);
     x+=(tx-x)*blend;y+=(ty-y)*blend;
     // A damped spring returns each specimen to its exact original geometry.
     const k=target>force?385:280,damping=pressing?30:rings?24:14.5;
     for(let n=0;n<4;n++){
       speed+=((target-force)*k-speed*damping)*dt/4;
       force+=speed*dt/4;
     }
     const alive=age<1.14||Math.abs(force-target)>.001||Math.abs(speed)>.022||
       (target>0&&Math.abs(tx-x)+Math.abs(ty-y)>.09)||now<holdUntil;
     if(!alive){
       previous=speed=0;x=tx;y=ty;force=target;
       if(!target){artist.reset();return}
     }
     artist.paint(x,y,force,age,origin);
     if(alive)schedule();
   }
   function track(e){
     const rect=svg.getBoundingClientRect();
     const scale=Math.min(rect.width/W,rect.height/H);
     if(!scale)return;
     tx=clamp(W-(rect.right-e.clientX)/scale,0,W);
     ty=clamp(H/2+(e.clientY-rect.top-rect.height/2)/scale,0,H);
     if(!force&&!frame){x=tx;y=ty}
   }
   function excite(){
     const now=performance.now();
     holdUntil=now+180;
     if(rings){pulse=now;origin=tx}
     schedule();
   }
   button.addEventListener('pointerenter',e=>{
     if(e.pointerType==='touch'||held!==null)return;
     over=true;track(e);schedule();
   });
   button.addEventListener('pointermove',e=>{
     if(held!==null?held!==e.pointerId:e.pointerType==='touch')return;
     track(e);schedule();
   });
   button.addEventListener('pointerleave',()=>{over=false;if(held===null)schedule()});
   button.addEventListener('pointerdown',e=>{
     if(!e.isPrimary||e.button!==0)return;
     held=e.pointerId;track(e);button.setPointerCapture(held);excite();
   });
   function release(e){
     if(e.pointerId!==held)return;
     held=null;
     const r=button.getBoundingClientRect();
     over=e.type==='pointerup'&&e.pointerType!=='touch'&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
     if(e.type==='pointercancel')holdUntil=0;
     schedule();
   }
   for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,release);
   function center(){tx=x=W/2;ty=y=H/2}
   button.addEventListener('keydown',e=>{
     if(e.key==='Escape'){reset();return}
     if(e.key!==' '&&e.key!=='Enter')return;
     e.preventDefault();
     if(e.repeat)return;
     keyboard=true;center();excite();
   });
   button.addEventListener('keyup',e=>{
     if(keyboard&&(e.key===' '||e.key==='Enter')){keyboard=false;schedule()}
   });
   button.addEventListener('click',e=>{if(!e.detail&&!keyboard){center();excite()}});
   button.addEventListener('blur',()=>{if(keyboard){keyboard=false;schedule()}});
   document.getElementById('figures').addEventListener('click',reset);
   window.addEventListener('blur',reset);
   window.addEventListener('hashchange',reset);
   document.addEventListener('visibilitychange',reset);
   reduced.addEventListener?.('change',reset);
 }
 document.querySelectorAll('.line-art').forEach(attach);
})();
