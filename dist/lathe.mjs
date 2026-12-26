// A tiny software rasterizer for the can. Camera faces +Z surfaces.
// Radius is one unit. Rows run from the pull-tab disk through the
// rolled seams and printed body to the concave bottom of the can.
// y, radius, brightness of rolled metal (-1 means enamel)
const profile = [
 [-2.34,.809, .34],[-2.39,.812,.8],[-2.411,.822,1.04],[-2.421,.841,1.55],
 [-2.418,.869,1.21],[-2.41,.881,.63],[-2.4,.891,1.55],[-2.391,.895,1.21],[-2.357,.896,.75],
 [-2.351,.894,1.17],[-2.342,.887,.8],[-2.336,.875,.30],[-2.333,.87,.25],
 [-2.302,.87,-1],[-2.256,.878,-1],[-2.216,.898,-1],[-2.106,.970,-1],
 [-2.068,.989,-1],[-2.023,.998,-1],[-1.98,1,-1],[-1.45,1,-1],[-.5,1,-1],[.52,1,-1],
 [1.42,1,-1],[2.101,1,-1],[2.144,.997,-1],[2.171,.989,-1],[2.195,.977,-1],
 [2.27,.91,-1],[2.29,.889,-1],[2.308,.858,-1],
 [2.32,.842,.42],[2.346,.825,1.44],[2.38,.816,.82],[2.394,.813,.56],[2.407,.799,1.16],
 [2.412,.768,1.53],[2.408,.741,.89],[2.376,.722,.46],[2.345,.712,.48],[2.284,.679,.75],
 [2.221,.605,1.12],[2.185,.51,1.34],[2.145,.33,.93],[2.124,.12,.8],[2.116,0,.87]
];
const tau=Math.PI*2;
const light=(x,center,spread)=>Math.exp(-(((x-center)/spread)**2));

export function render(w,h,pixels,wrap,top,yaw=0,tilt=.116) {
 const S=Math.min(w/2.06,h/5.2),c=Math.cos(tilt),s=Math.sin(tilt);
 const N=h<700?88:164, depth=new Float32Array(w*h).fill(-10);
 pixels.fill(0);
 const vert=(y,x,z,u,v,illum,shine)=>({
  x:w/2+x*S-.5,y:h/2+(y*c+z*s)*S-.5,z:z*c-y*s,u,v,illum,shine
 });
 const positions=Array.from({length:N+1},(_,i)=>[Math.sin((i/N-.5)*tau+yaw),Math.cos((i/N-.5)*tau+yaw)]);
 // Varying reflections on the rolled aluminum and lacquer. Distinct light
 // strips give the neck and foot depth even on the small cart thumbnail.
 function ring(k){
  const [y,r,m]=profile[k], [y0,r0]=profile[k-1]||profile[k],[y1,r1]=profile[k+1]||profile[k];
  const d=Math.hypot(r1-r0,y1-y0), ny=-(r1-r0)/d, rn=(y1-y0)/d;
  return positions.map(([sx,sz],i)=>{
   const X=sx*rn,Y=ny*c+sz*rn*s,Z=sz*rn*c-ny*s;
   const band=(1-X*.03);
   const cap=light(X,-.51,.185),right=light(X,.86,.047);
   let diffuse=.685+.326*Z-.152*X-.29*Y+.24*light(X,-.974,.033)-.185*light(X,.736,.176)-.042*y;
   let shininess= (cap*32+light(X,-.59,.038)*10+right*25+18*light(X,.982,.054))*band+light(Y,-.53,.084)*36;
   if(m!==-1){
    const f=.57+.15*Math.cos(13*X)+.21*Math.cos(5*X-.72)-.23*Y;
    shininess=m*(56+127*f+228*light(X,-.52,.16)+183*light(X,.44,.13)+118*light(X,.9,.05)-70*light(X,.17,.064)-68*light(X,-.837,.082));
    diffuse=0;
   } else {
    if(k===13)diffuse*=.64;
    if(k===30)diffuse*=.66;
   }
   return vert(y,r*sx,r*sz,i/N*(wrap.width-1),Math.min(1,Math.max(0,(y+2.302)/4.61))*(wrap.height-1),diffuse,shininess)
  })
 }
 // Barycentric interpolation in an orthographic projection, with depth
 // testing so the label, double seam and lid occlude one another at any tilt.
 function tri(a,b,e,texture,cap=false) {
  let ax=a.x,ay=a.y,bx=b.x-ax,by=b.y-ay,ex=e.x-ax,ey=e.y-ay;
  const det=bx*ey-by*ex;
  if(det<.00001)return;
  const x0=Math.max(0,Math.ceil(Math.min(ax,b.x,e.x))), x1=Math.min(w-1,Math.floor(Math.max(ax,b.x,e.x))),
    y0=Math.max(0,Math.ceil(Math.min(ay,b.y,e.y))),y1=Math.min(h-1,Math.floor(Math.max(ay,b.y,e.y)));
  const {data,width}=texture;
  const db=ey/det,de=-by/det;
  for(let j=y0;j<=y1;j++){
   let B=((x0-ax)*ey-(j-ay)*ex)/det,E=((j-ay)*bx-(x0-ax)*by)/det,off=j*w+x0;
   for(let i=x0;i<=x1;i++,B+=db,E+=de,off++){
    const A=1-B-E;
    if(A<-.00001||B<-.00001||E<-.00001)continue;
    const z=a.z*A+b.z*B+e.z*E;
    if(z<=depth[off])continue;
    depth[off]=z;
    const tu=(a.u*A+b.u*B+e.u*E+.5)|0,tv=(a.v*A+b.v*B+e.v*E+.5)|0,t=(tv*width+tu)*4,o=off*4;
    let l=a.illum*A+b.illum*B+e.illum*E;
    const n=(((i*73+j*127+i*j*59)&255)-127)/128;
    let light=a.shine*A+b.shine*B+e.shine*E+n*(l===0?6:2.25);
    if(cap)l*=.95+.17*Math.cos((i-w/2)*8/S);
    const warm=Math.max(0,1-l);
    pixels[o]=data[t]*l+light+warm*5;
    pixels[o+1]=data[t+1]*l+light*.988;
    pixels[o+2]=data[t+2]*l+light*.972-warm*3;
    pixels[o+3]=255;
   }
  }
 }
 let row=ring(0);
 if(s>0){
  const origin=vert(-2.34,0,0,top.width*.5,top.height*.5,1,0);
  function edge(i){
   const [x,z]=positions[i],a=(i/N-.5)*tau;
   return vert(-2.34,x*.809,z*.809,(Math.sin(a)*.498+.5)*(top.width-1),(Math.cos(a)*.498+.5)*(top.height-1),1,0);
  }
  for(let j=0;j<N;j++)tri(origin,edge(j+1),edge(j),top,true);
 }
 for(let k=1;k<profile.length;k++){
  const next=ring(k);
  for(let i=0;i<N;i++){
   tri(row[i],row[i+1],next[i],wrap);
   tri(next[i],row[i+1],next[i+1],wrap);
  }
  row=next;
 }
}
