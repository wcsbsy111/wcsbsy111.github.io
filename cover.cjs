// Publication figures. Geometry is drawn at build time so it is present even
// with scripts disabled, and each ring and slice can respond independently.
const fix=n=>+n.toFixed(2), tau=Math.PI*2;
const width=384, height=156, margin=1.5;
const wrap=(name,stroke,content)=>'<svg class="'+name+'" viewBox="0 0 '+width+' '+height+'" preserveAspectRatio="xMaxYMid meet" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+stroke+'">'+content+'</svg>';

// One ring for each of the review’s 86 studies. The changing elliptical
// cross sections evoke a conversation. They do not encode measurements.
function review(){
 const rings=Array.from({length:86},(_,i)=>{
   const t=i/85,a=(t-.5)*tau;
   const y=78-19*Math.sin(2*a);
   const m=Math.sin(Math.PI*t)**.42;
   const ry=10+45*m*(.14+.86*Math.sin(a)**2);
   const rx=(7+12*Math.sin(2*a+.7)**2+20*Math.cos(a)**2);
   const angle=29*Math.sin(a+.88)-4,theta=angle*Math.PI/180;
   const reach=Math.hypot(rx*Math.cos(theta),ry*Math.sin(theta));
   return {t,y,rx,ry,angle,reach};
 });
 const edgeA=rings[0].reach+margin, edgeB=width-margin-rings[85].reach;
 return wrap('rings',1.12,rings.map(r=>{
   const u=edgeA+(edgeB-edgeA)*r.t;
   return '<ellipse transform="translate('+fix(u)+' '+fix(r.y)+') rotate('+fix(r.angle)+')" rx="'+fix(r.rx)+'" ry="'+fix(r.ry)+'"/>';
 }).join(''));
}

// Join contours before projection. Shared grid edges are represented by
// the same integer key, avoiding duplicate strokes along adjacent cells.
function contours(nx,ny,sample){
 const stride=nx+1,values=new Float64Array(stride*(ny+1));
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)values[j*stride+i]=sample(i/nx,j/ny);
 const nodes=new Map();
 function link(a,b){a.links.push(b);b.links.push(a)}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const k=stride*j+i,vertices=[k,k+1,k+1+stride,k+stride],cut=[];
   for(let l=0;l<4;l++){
     const p=vertices[l],q=vertices[(l+1)%4],a=values[p],b=values[q];
     if((a<0)===(b<0))continue;
     const id=2*Math.min(p,q)+(l%2);
     if(!nodes.has(id)){
       const f=a/(a-b);
       const x=p%stride+f*(q%stride-p%stride),y=Math.floor(p/stride)+f*(Math.floor(q/stride)-Math.floor(p/stride));
       nodes.set(id,{x:x/nx,y:y/ny,links:[]});
     }
     cut.push(nodes.get(id));
   }
   if(cut.length===2)link(cut[0],cut[1]);
   if(cut.length===4){
     const center=sample((i+.5)/nx,(j+.5)/ny);
     if((center<0)!==(values[k]<0))cut.unshift(cut.pop());
     link(cut[0],cut[1]);link(cut[2],cut[3]);
   }
 }
 const result=[];
 for(const degree of [1,2])for(const node of nodes.values()){
   if(node.seen||node.links.length!==degree)continue;
   const line=[];
   let current=node;
   while(current&&!current.seen){
     line.push(current);current.seen=true;
     current=current.links.find(n=>!n.seen);
   }
   if(degree===2)line.push(node);
   result.push(line);
 }
 return result;
}
// Bound segment length so a local indentation stays smooth in motion.
function simplify(line){
 const out=[line[0]];
 function split(i,j){
   const [x,y]=line[i],[x2,y2]=line[j],dx=x2-x,dy=y2-y;
   let peak=0,at=0;
   for(let k=i+1;k<j;k++){
     const d=Math.abs((line[k][1]-y)*dx-(line[k][0]-x)*dy);
     if(d>peak){peak=d;at=k}
   }
   const len=Math.hypot(dx,dy);
   if(j-i>1&&(len>8||peak>.08*len)){
     if(peak<=.08*len)at=(i+j)>>1;
     split(i,at);split(at,j);
   }else out.push(line[j]);
 }
 split(0,line.length-1);
 return out;
}
// An oblique view across 2.75 cells of a triply periodic gyroid. The
// projected extent is derived from visible vertices, not a CSS scale.
function gyroid(){
 const x=2.75,y=1.08,z=1.02,phase=[.01,.1,.08];
 const depth=77,dy=43,tilt=5,H=86,n=32;
 const sections=[];
 let l=Infinity,r=-Infinity,top=Infinity,bottom=-Infinity;
 for(let i=0;i<n;i++){
   const w=i/(n-1);
   const sample=(u,v,h=w)=>{
     const a=tau*(u*x+phase[0]),b=tau*(v*y+phase[1]),c=tau*(h*z+phase[2]);
     return Math.sin(a)*Math.cos(b)+Math.sin(b)*Math.cos(c)+Math.sin(c)*Math.cos(a);
   };
   const du=depth/(width-depth),dz=(du*tilt+dy)/H;
   function visible({x:u,y:v}){
     // Ray march toward the viewer to remove lines behind pore walls.
     const max=Math.min(1-v,(1-u)/du,(1-w)/dz);
     if(max<.003)return true;
     const sign=sample(u+du*.012,v+.012,w+dz*.012)>0?1:-1;
     for(let t=.026;t<max+.024;t+=.024){
       const d=Math.min(max,t);
       if(sign*sample(u+d*du,v+d,w+d*dz)<-.002)return false;
     }
     return true;
   }
   const lines=[];
   for(const line of contours(Math.ceil(x*44),Math.ceil(y*44),sample)){
     let segment=[],prior=null,wasVisible=false;
     for(const p of line){
       const on=visible(p);
       if(prior&&on!==wasVisible){
         let a=prior,b=p;
         for(let k=0;k<6;k++){
           const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
           if(visible(mid)===on)b=mid;else a=mid;
         }
         segment.push(a);
         if(!on){lines.push(segment);segment=[]}
       }
       if(on)segment.push(p);
       prior=p;wasVisible=on;
     }
     if(segment.length>1)lines.push(segment);
   }
   const paths=lines.map(line=>line.map(p=>{
     const px=p.x*(width-depth)-depth*p.y,py=p.x*tilt+p.y*dy+(1-w)*H;
     l=Math.min(l,px);r=Math.max(r,px);top=Math.min(top,py);bottom=Math.max(bottom,py);
     return [px,py];
   }));
   sections.push(paths);
 }
 const scale=(width-margin*2)/(r-l);
 const ox=margin-l*scale,oy=(height-(top+bottom)*scale)*.5;
 return wrap('lattice',1.06,sections.map((paths,i)=>{
   const commands=paths.map(line=>'M'+simplify(line).map(([px,py])=>fix(ox+px*scale)+' '+fix(oy+py*scale)).join(' ')).join('');
   return '<path data-z="'+fix(i/(n-1))+'" d="'+commands+'"/>';
 }).join(''));
}
module.exports={review,gyroid};
