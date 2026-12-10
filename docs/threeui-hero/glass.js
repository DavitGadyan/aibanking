const z=`#version 300 es
in vec2 a; uniform vec4 uQ; uniform vec2 uRes;
void main(){ vec2 p=uQ.xy+a*uQ.zw; gl_Position=vec4(p.x/uRes.x*2.-1.,1.-p.y/uRes.y*2.,0.,1.); }`,V=`#version 300 es
precision highp float;
out vec4 o;
uniform sampler2D uPlate;
uniform vec2 uRes;
uniform vec4 uPM;
uniform float uLodB, uBlur, uSat, uRing;
uniform vec2 uC, uHB;
uniform float uR, uW, uH, uDepth, uLens, uPress;
uniform vec3 uDisc;
uniform float uSy[6], uSa[6];
uniform vec4 uSr; uniform float uSra; uniform vec4 uSv; uniform vec2 uSvk;
const vec3 INK=vec3(0.043,0.039,0.035);

// the page's scrim over the house (hero.js scrimSpec), so the glass sees what the page shows
float scrim(vec2 s){
  float y=s.y/uRes.y, a=uSa[0];
  for(int i=1;i<6;i++) a=mix(a,uSa[i],clamp((y-uSy[i-1])/max(uSy[i]-uSy[i-1],1e-4),0.,1.));
  vec2 r=(s/uRes-uSr.xy)/uSr.zw; a=1.-(1.-a)*(1.-uSra*clamp(1.-dot(r,r),0.,1.));
  vec2 v=(s/uRes-uSv.xy)/uSv.zw; a=1.-(1.-a)*(1.-uSvk.y*clamp((length(v)-uSvk.x)/(1.-uSvk.x),0.,1.));
  return a;
}
vec3 plate(vec2 s, float lod){
  vec3 c=textureLod(uPlate, clamp(s*uPM.xy+uPM.zw,0.001,0.999), max(lod+uLodB,0.)).rgb;
  return mix(c,INK,scrim(s));
}
// blur(var(--gx-blur)): a Gaussian of uBlur device px, as 13 taps over the picture's mip chain (7, one
// ring on a coarser mip, on the lighter graphics levels: uRing 0)
vec3 gblur(vec2 s){
  float lod=log2(max(uBlur*0.6,1.))+(1.-uRing)*0.6;
  vec3 acc=plate(s,lod);
  for(int i=0;i<6;i++){
    float t=float(i)*1.0472;
    acc+=plate(s+uBlur*mix(1.25,0.95,uRing)*vec2(cos(t+0.2618),sin(t+0.2618)),lod)*0.64;
    if(uRing>0.5) acc+=plate(s+uBlur*1.9*vec2(cos(t+0.7854),sin(t+0.7854)),lod)*0.16;
  }
  return acc/(1.+6.*(0.64+0.16*uRing));
}
// saturate(125%), then #gu-absorb (glass-ui.js absorbDefs): bright areas held down by their
// luminance (0.88 / (1 + 3 max(l - 0.18, 0))), then lifted toward Andon's near-black
vec3 filt(vec3 c){
  float s=uSat;
  mat3 M=mat3(0.213+0.787*s,0.213-0.213*s,0.213-0.213*s, 0.715-0.715*s,0.715+0.285*s,0.715-0.715*s, 0.072-0.072*s,0.072-0.072*s,0.072+0.928*s);
  c=clamp(M*c,0.,1.);
  float l=dot(c,vec3(0.2126,0.7152,0.0722));
  return clamp(c*(0.88/(1.+3.*max(l-0.18,0.)))+vec3(0.051,0.047,0.043),0.,1.);
}
// the shape (device px, centred): a rounded rectangle, a capsule when uR is half its height
float sdR(vec2 p){ vec2 d=abs(p)-(uHB-uR); return length(max(d,0.))+min(max(d.x,d.y),0.)-uR; }
// the glass's height (px): a rounded bevel uW wide at the edge, flat inside; the knob a raised lens
float hgt(vec2 p){
  float e=-sdR(p); if(e<=0.) return 0.;
  float t=1.-clamp(e/uW,0.,1.), h=uH*(1.-t*t);
  if(uDisc.z>0.){ vec2 r=(p-uDisc.xy)/uDisc.z; float r2=dot(r,r); if(r2<1.) h+=uLens*uDisc.z*(1.-0.45*uPress)*(1.-r2); }
  return h;
}
vec3 normalAt(vec2 p){
  vec2 g=vec2(hgt(p+vec2(1.,0.))-hgt(p-vec2(1.,0.)), hgt(p+vec2(0.,1.))-hgt(p-vec2(0.,1.)))*0.5;
  return normalize(vec3(-g,1.));
}
// Snell through the top of the glass, down to the picture uDepth below
vec2 bend(vec3 N, float ior){ vec3 R=refract(vec3(0.,0.,-1.),N,1./ior); return R.xy/max(-R.z,0.2)*uDepth; }
void main(){
  vec2 P=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), p=P-uC;
  float cov=clamp(0.5-sdR(p),0.,1.);
  if(cov<=0.){ o=vec4(0.); return; }
  vec3 N=normalAt(p), col;
  if(N.z>0.99995) col=gblur(P);
  else col=vec3(gblur(P+bend(N,1.38)).r, gblur(P+bend(N,1.53)).g, gblur(P+bend(N,1.68)).b);
  o=vec4(filt(col)*cov,cov);
}`;function Q(c="hb-absorb"){const p=Array.from({length:33},(_,w)=>(.88/(1+3*Math.max(w/32-.18,0))).toFixed(4)).join(" ");return`<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true" focusable="false"><defs><filter id="${c}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix in="SourceGraphic" type="matrix" values=".2126 .7152 .0722 0 0  .2126 .7152 .0722 0 0  .2126 .7152 .0722 0 0  0 0 0 0 1" result="lum"/><feComponentTransfer in="lum" result="fac"><feFuncR type="table" tableValues="${p}"/><feFuncG type="table" tableValues="${p}"/><feFuncB type="table" tableValues="${p}"/></feComponentTransfer><feComposite in="SourceGraphic" in2="fac" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="dim"/><feComponentTransfer in="dim"><feFuncR type="linear" slope="1" intercept=".051"/><feFuncG type="linear" slope="1" intercept=".047"/><feFuncB type="linear" slope="1" intercept=".043"/><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer></filter></defs></svg>`}function j(c,{scrim:A=null,maxDpr:p=2,blur:_=8,saturate:w=1.25}={}){const e=c.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!1,powerPreference:"high-performance"});if(!e)return null;const L=(t,r)=>{const u=e.createShader(t);if(e.shaderSource(u,r),e.compileShader(u),!e.getShaderParameter(u,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(u));return u},s=e.createProgram();if(e.attachShader(s,L(e.VERTEX_SHADER,z)),e.attachShader(s,L(e.FRAGMENT_SHADER,V)),e.bindAttribLocation(s,0,"a"),e.linkProgram(s),!e.getProgramParameter(s,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(s));e.useProgram(s);const n={};for(const t of["uPlate","uRes","uPM","uLodB","uBlur","uSat","uRing","uC","uHB","uR","uW","uH","uDepth","uLens","uPress","uDisc","uSy","uSa","uSr","uSra","uSv","uSvk","uQ"])n[t]=e.getUniformLocation(s,t);const U=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,U),e.bufferData(e.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);const D=e.createTexture();e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.uniform1i(n.uPlate,0),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.NONE),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA);const I=window.matchMedia("(prefers-reduced-motion: reduce)"),R=[];let a=1,d=1,m=1,v=null,B=0,G=0,b=null,l=0,g=!0,E=!1,x=p,M=1,y=1,C=0,P=0;const f={frames:0,captures:0,captureMs:0,skipped:0,items:R};function N(){a=Math.min(window.devicePixelRatio||1,x),d=Math.max(1,Math.round(window.innerWidth*a)),m=Math.max(1,Math.round(window.innerHeight*a)),(c.width!==d||c.height!==m)&&(c.width=d,c.height=m)}function F(t){const r=t.el.getBoundingClientRect();if(!r.width||!r.height){t.ok=!1;return}const u=parseFloat(getComputedStyle(t.el).borderTopLeftRadius),i=Math.min(r.height/2,r.width/2,u>0?u:0);if(t.ok=!0,t.c=[(r.left+r.width/2)*a,(r.top+r.height/2)*a],t.hb=[r.width/2*a,r.height/2*a],t.r=i*a,t.w=Math.min(Math.max(i*.55,6),16)*a,t.h=t.w*.5*t.thick,t.disc=[0,0,0],t.lens){const o=t.lens.getBoundingClientRect();t.disc=[(o.left+o.width/2-(r.left+r.width/2))*a,(o.top+o.height/2-(r.top+r.height/2))*a,o.width/2*a]}}function k(){N();for(const t of R)F(t);b=v?v.getBoundingClientRect():null,h()}function X(t){if(!g||E)return;if((v!==t||!b)&&(v=t,b=t.getBoundingClientRect()),t.width>=P)P=t.width,C=0;else if(y>1&&C++%y!==0){f.skipped++;return}const r=performance.now();e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,D),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t),e.generateMipmap(e.TEXTURE_2D),B=t.width,G=t.height,f.captures++,f.captureMs+=performance.now()-r,S()}function S(){if(l&&(cancelAnimationFrame(l),l=0),!g||E||!v)return;e.viewport(0,0,d,m),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.useProgram(s);const t=b;e.uniform2f(n.uRes,d,m),e.uniform4f(n.uPM,1/(a*t.width),1/(a*t.height),-t.left/t.width,-t.top/t.height),e.uniform1f(n.uLodB,Math.log2(Math.max(B/(t.width*a),.001))),e.uniform1f(n.uBlur,_*a),e.uniform1f(n.uSat,w),e.uniform1f(n.uRing,M);const r=A||{y:[0,1,1,1,1,1],a:[0,0,0,0,0,0],r:[.5,.5,1,1],ra:0,v:[.5,.5,1,1,1,0]};e.uniform1fv(n.uSy,r.y),e.uniform1fv(n.uSa,r.a),e.uniform4fv(n.uSr,r.r),e.uniform1f(n.uSra,r.ra),e.uniform4f(n.uSv,r.v[0],r.v[1],r.v[2],r.v[3]),e.uniform2f(n.uSvk,r.v[4],r.v[5]);let u=!1;for(const i of R){if(!i.ok)continue;i.press+=(i.pressT-i.press)*(I.matches?1:.4),Math.abs(i.pressT-i.press)>.004?u=!0:i.press=i.pressT;const o=2*a;e.uniform4f(n.uQ,i.c[0]-i.hb[0]-o,i.c[1]-i.hb[1]-o,2*(i.hb[0]+o),2*(i.hb[1]+o)),e.uniform2f(n.uC,i.c[0],i.c[1]),e.uniform2f(n.uHB,i.hb[0],i.hb[1]),e.uniform1f(n.uR,i.r),e.uniform1f(n.uW,i.w),e.uniform1f(n.uH,i.h),e.uniform1f(n.uDepth,i.depth*a),e.uniform1f(n.uLens,i.lensRise),e.uniform1f(n.uPress,i.press),e.uniform3f(n.uDisc,i.disc[0],i.disc[1],i.disc[2]),e.drawArrays(e.TRIANGLE_STRIP,0,4)}f.frames++,u&&h()}function h(){!l&&g&&!E&&(l=requestAnimationFrame(()=>{l=0,S()}))}function H(t,r={}){const u={el:t,lens:r.lens||null,thick:r.thick??1,depth:r.depth??10,lensRise:r.lensRise??.42,press:0,pressT:0,ok:!1};if(R.push(u),F(u),u.lens){const i=()=>{u.pressT=1,S()},o=()=>{u.pressT&&(u.pressT=0,h())};t.addEventListener("pointerdown",i),t.addEventListener("pointerup",o),t.addEventListener("pointercancel",o),t.addEventListener("pointerleave",o),t.addEventListener("keydown",T=>{(T.key==="Enter"||T.key===" ")&&T.target===t&&!T.repeat&&(i(),setTimeout(o,140))})}return u}function O(t={}){t.dpr!=null&&t.dpr!==x&&(x=t.dpr,k()),t.taps!=null&&(M=t.taps>=13?1:0),t.every!=null&&(y=Math.max(1,t.every|0)),P=0,h()}function W(t){g=!!t,g?h():l&&(cancelAnimationFrame(l),l=0)}return c.addEventListener("webglcontextlost",t=>{t.preventDefault(),E=!0,f.onlost&&f.onlost()}),N(),Object.assign(f,{add:H,layout:k,capture:X,draw:S,request:h,setVisible:W,setQuality:O,gl:e})}export{Q as absorbDefs,j as createGlass};
