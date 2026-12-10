import*as t from"three";const b=10,C=32,p={select:{width:2,line:1,fill:.12},hover:{width:1.5,line:.8,fill:.06},hidden:.38,rimWidth:1.25,rim:.2},B=`
void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }`,V=`
#include <common>
void main() {
	#include <begin_vertex>
	#include <project_vertex>
}`,U=`
uniform sampler2D tDepth;
uniform float uHasDepth;
uniform float uDrawn;
uniform float uOrtho;
uniform vec2 uOrigin;
uniform vec2 uInvFull;
uniform vec2 uNearFar;
uniform vec4 uChan;
float viewZ( float d ) {
	float n = uNearFar.x, f = uNearFar.y;
	return uOrtho > 0.5 ? n + d * ( f - n ) : n * f / ( f - d * ( f - n ) );
}
void main() {
	float vis = 1.0;
	if ( uHasDepth > 0.5 ) {
		// the scene's depth round this pixel (the refinement's latest sample: jittered by up to half
		// a pixel, so its 3 x 3 neighbourhood, not the pixel alone)
		vec2 p = gl_FragCoord.xy + uOrigin;
		float z = viewZ( gl_FragCoord.z ), lo = 1e9, hi = 0.0;
		for ( int y = -1; y <= 1; y ++ ) for ( int x = -1; x <= 1; x ++ ) {
			float s = viewZ( texture2D( tDepth, ( p + vec2( float( x ), float( y ) ) ) * uInvFull ).x );
			lo = min( lo, s ); hi = max( hi, s );
		}
		float tol = 0.02 + 0.01 * z;
		if ( uDrawn > 0.5 && z < lo - tol ) discard;   // an opaque part nothing drew here: cut away
		vis = step( z, hi + tol );                     // else in view unless something stands in front
	}
	gl_FragColor = uChan * vec4( 1.0, vis, 1.0, vis );
}`,A=`
uniform sampler2D tMask;
uniform vec2 uInvRT;
void main() {
	vec4 h = vec4( ${C}.0 );
	for ( int x = -${b}; x <= ${b}; x ++ ) {
		vec4 m = texture2D( tMask, ( gl_FragCoord.xy + vec2( float( x ), 0.0 ) ) * uInvRT );
		h = min( h, mix( vec4( ${C}.0 ), vec4( abs( float( x ) ) ), step( 0.5, m ) ) );
	}
	gl_FragColor = h / ${C}.0;
}`,L=`
uniform sampler2D tDist;
uniform vec2 uInvRT;
uniform vec2 uOrigin;
uniform vec2 uSize;
uniform vec3 uAccent;
uniform vec4 uSel;     // width px, line alpha, fill alpha, -
uniform vec4 uHov;
uniform vec3 uLook;    // hidden factor, rim width px, rim alpha
float line( float d, float w ) { return d > 0.25 ? clamp( w + 1.0 - d, 0.0, 1.0 ) : 0.0; }
void main() {
	vec2 local = gl_FragCoord.xy - uOrigin;
	if ( local.x < 0.0 || local.y < 0.0 || local.x > uSize.x || local.y > uSize.y ) discard;
	vec4 d2 = vec4( 1e6 );
	for ( int y = -${b}; y <= ${b}; y ++ ) {
		vec4 h = floor( texture2D( tDist, ( local + vec2( 0.0, float( y ) ) ) * uInvRT ) * ${C}.0 + 0.5 );
		vec4 dd = h * h + float( y * y );
		d2 = min( d2, mix( dd, vec4( 1e6 ), step( ${C-.5}, h ) ) );
	}
	vec4 d = sqrt( d2 );   // to the selection (all, in view), to the hover (all, in view)
	float hid = uLook.x;
	// selection
	float inS = 1.0 - step( 0.25, d.x ), inSv = 1.0 - step( 0.25, d.y );
	float lS = max( line( d.y, uSel.x ), line( d.x, uSel.x ) * hid ) * uSel.y * ( 1.0 - inS );   // the silhouette only
	float fS = ( inSv + ( inS - inSv ) * hid ) * uSel.z;
	float rS = max( line( d.y, uSel.x + uLook.y ), line( d.x, uSel.x + uLook.y ) * hid ) * ( 1.0 - inS );
	// hover
	float inH = 1.0 - step( 0.25, d.z ), inHv = 1.0 - step( 0.25, d.w );
	float lH = max( line( d.w, uHov.x ), line( d.z, uHov.x ) * hid ) * uHov.y * ( 1.0 - inH );
	float fH = ( inHv + ( inH - inHv ) * hid ) * uHov.z;
	float rH = max( line( d.w, uHov.x + uLook.y ), line( d.z, uHov.x + uLook.y ) * hid ) * ( 1.0 - inH );
	float a = 1.0 - ( 1.0 - max( lS, fS ) ) * ( 1.0 - max( lH, fH ) );
	float rim = max( rS, rH ) * uLook.z * ( 1.0 - a );
	gl_FragColor = vec4( uAccent * a, a + rim );
}`,N=c=>c.isMeshStandardMaterial||c.isMeshLambertMaterial||c.isMeshPhongMaterial||c.isMeshToonMaterial,F=c=>Array.isArray(c.material)?c.material[0]:c.material;function q(c){if(!c.isMesh||c.userData.batchMerged||c.userData.noHighlight)return!1;const i=c.geometry;if(!i||!i.attributes||!i.attributes.position)return!1;const r=F(c);return!(!r||r.visible===!1||r.colorWrite===!1||r.blending===t.AdditiveBlending||r.transparent&&(!N(r)||r.opacity<.1||c.userData.cord))}function j(c){for(let i=c;i;i=i.parent)if(!i.visible)return!1;return!0}function E(c,{hidden:i=!1,skip:r=null,drawn:h=!0}={}){const a=[],e=s=>{if(!(!i&&!s.visible||r&&r.has(s))){if(q(s)){const l=F(s);a.push({obj:s,drawn:h&&!l.transparent&&l.depthWrite!==!1})}for(const l of s.children)e(l)}};for(const s of c)s&&j(s.parent)&&(i||s.visible)&&e(s);return a}class ${constructor(i,r){this.r=i;const a=new t.Color(r).getHex(t.SRGBColorSpace);this.accent=new t.Vector3((a>>16&255)/255,(a>>8&255)/255,(a&255)/255),this.scene=new t.Scene,this.scene.matrixWorldAutoUpdate=!1,this.cam=new t.Camera,this.cam.matrixWorldAutoUpdate=!1,this.quadCam=new t.OrthographicCamera(-1,1,1,-1,0,1),this.proxies=new Map,this.rtMask=null,this.rtDist=null,this.U={tDepth:{value:null},uHasDepth:{value:0},uOrtho:{value:0},uOrigin:{value:new t.Vector2},uInvFull:{value:new t.Vector2(1,1)},uNearFar:{value:new t.Vector2(.1,100)}};const e=(l,u)=>new t.ShaderMaterial({vertexShader:V,fragmentShader:U,uniforms:{...this.U,uChan:{value:new t.Vector4(...l)},uDrawn:{value:u?1:0}},side:t.DoubleSide,depthTest:!1,depthWrite:!1,toneMapped:!1,blending:t.CustomBlending,blendEquation:t.MaxEquation,blendSrc:t.OneFactor,blendDst:t.OneFactor});this.mats={select:[e([1,1,0,0],!1),e([1,1,0,0],!0)],hover:[e([0,0,1,1],!1),e([0,0,1,1],!0)]};const s=(l,u,o={})=>{const d=new t.ShaderMaterial({vertexShader:B,fragmentShader:l,uniforms:u,depthTest:!1,depthWrite:!1,toneMapped:!1,...o}),g=new t.Mesh(new t.PlaneGeometry(2,2),d);g.frustumCulled=!1;const m=new t.Scene;return m.add(g),{m:d,sc:m}};this.distH=s(A,{tMask:{value:null},uInvRT:{value:new t.Vector2}},{blending:t.NoBlending}),this.compose=s(L,{tDist:{value:null},uInvRT:{value:new t.Vector2},uOrigin:{value:new t.Vector2},uSize:{value:new t.Vector2},uAccent:{value:this.accent},uSel:{value:new t.Vector4},uHov:{value:new t.Vector4},uLook:{value:new t.Vector3}},{transparent:!0,premultipliedAlpha:!0,blending:t.NormalBlending}),this._vp=new t.Matrix4,this._S=new t.Matrix4,this._v4=new t.Vector4,this._box=new t.Box3,this._db=new t.Vector2,this._sc=new t.Vector4,this._cc=new t.Color}_sync(i,r,h){for(const a of i){const e=a.obj,s=a.geometry||e.geometry;if(!e||!s)continue;const l=!!e.isInstancedMesh&&!a.geometry,u=r+"|"+e.id+"|"+s.id;let o=this.proxies.get(u);o||(o=l?new t.InstancedMesh(s,this.mats[r][0],1):new t.Mesh(s,this.mats[r][0]),o.matrixAutoUpdate=!1,o.matrixWorldAutoUpdate=!1,o.frustumCulled=!1,this.proxies.set(u,o),this.scene.add(o)),o.material=this.mats[r][a.drawn?1:0],l&&(o.instanceMatrix=e.instanceMatrix,o.count=e.count,o.boundingBox=null),o.matrixWorld.copy(e.matrixWorld),o.visible=!0,h.add(o)}}_rect(i,r,h){let a=1/0,e=1/0,s=-1/0,l=-1/0,u=!1;const o=this._v4,d=this._box,g=this._vp;for(const f of this.scene.children){if(!f.visible)continue;let w;if(f.isInstancedMesh?(f.computeBoundingBox(),w=f.boundingBox):(f.geometry.boundingBox||f.geometry.computeBoundingBox(),w=f.geometry.boundingBox),!(!w||w.isEmpty())){d.copy(w);for(let y=0;y<8;y++){if(o.set(y&1?d.max.x:d.min.x,y&2?d.max.y:d.min.y,y&4?d.max.z:d.min.z,1).applyMatrix4(f.matrixWorld).applyMatrix4(g),o.w<=1e-5){a=-1,e=-1,s=1,l=1,u=!0,y=8;break}const T=o.x/o.w,v=o.y/o.w;a=Math.min(a,T),s=Math.max(s,T),e=Math.min(e,v),l=Math.max(l,v),u=!0}}}if(!u)return null;const m=Math.max(0,Math.floor((a*.5+.5)*i)-h),D=Math.min(i,Math.ceil((s*.5+.5)*i)+h),H=Math.max(0,Math.floor((e*.5+.5)*r)-h),n=Math.min(r,Math.ceil((l*.5+.5)*r)+h);return D-m<1||n-H<1?null:{x:m,y:H,w:D-m,h:n-H}}_targets(i,r){const h=this.rtMask,a=u=>Math.ceil(u/128)*128;if(h&&h.width>=i&&h.height>=r&&h.width*h.height<=Math.max(4*i*r,512*512))return;const e=a(i),s=a(r);for(const u of["rtMask","rtDist"])this[u]&&this[u].dispose();const l={minFilter:t.NearestFilter,magFilter:t.NearestFilter,generateMipmaps:!1,depthBuffer:!1,type:t.UnsignedByteType};this.rtMask=new t.WebGLRenderTarget(e,s,l),this.rtDist=new t.WebGLRenderTarget(e,s,l)}draw(i,r,h,a){const e=this.r,s=new Set;i.updateMatrixWorld(),this._sync(r,"select",s),this._sync(h,"hover",s);for(const[M,x]of this.proxies)s.has(x)||(this.scene.remove(x),this.proxies.delete(M));if(!s.size)return;const l=e.getDrawingBufferSize(this._db),u=l.x,o=l.y,d=e.getPixelRatio(),g=u/Math.max(1,e.domElement.clientWidth||u/d),m=Math.min(p.select.width*g,5),D=Math.min(p.hover.width*g,4.5),H=Math.min(p.rimWidth*g,b-1-m);this._vp.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse);const n=this._rect(u,o,b+2);if(!n)return;this._targets(n.w,n.h);const f=n.w/u,w=n.h/o,y=(n.x+n.w/2)/u*2-1,T=(n.y+n.h/2)/o*2-1;this._S.set(1/f,0,0,-y/f,0,1/w,0,-T/w,0,0,1,0,0,0,0,1);const v=this.cam;v.matrixWorld.copy(i.matrixWorld),v.matrixWorldInverse.copy(i.matrixWorldInverse),v.projectionMatrix.multiplyMatrices(this._S,i.projectionMatrix),v.projectionMatrixInverse.copy(v.projectionMatrix).invert();const _=this.U;_.tDepth.value=a||null,_.uHasDepth.value=a?1:0,_.uOrtho.value=i.isOrthographicCamera?1:0,_.uOrigin.value.set(n.x,n.y),_.uInvFull.value.set(1/u,1/o),_.uNearFar.value.set(i.near,i.far);const I=e.getRenderTarget(),k=e.autoClear,W=e.getClearAlpha();e.getClearColor(this._cc);const z=e.getScissorTest();e.getScissor(this._sc);const O=e.shadowMap.autoUpdate,R=e.shadowMap.needsUpdate;e.shadowMap.autoUpdate=!1,e.shadowMap.needsUpdate=!1,e.autoClear=!1;try{const M=this.rtMask,x=this.rtDist;M.viewport.set(0,0,n.w,n.h),M.scissorTest=!1,x.viewport.set(0,0,n.w,n.h),x.scissorTest=!1,e.setRenderTarget(M),e.setClearColor(0,0),e.clear(!0,!1,!1),e.render(this.scene,v),e.setRenderTarget(x),e.setClearColor(16777215,1),e.clear(!0,!1,!1),this.distH.m.uniforms.tMask.value=M.texture,this.distH.m.uniforms.uInvRT.value.set(1/M.width,1/M.height),e.render(this.distH.sc,this.quadCam);const S=this.compose.m.uniforms;S.tDist.value=x.texture,S.uInvRT.value.set(1/x.width,1/x.height),S.uOrigin.value.set(n.x,n.y),S.uSize.value.set(n.w,n.h),S.uSel.value.set(m,p.select.line,p.select.fill,0),S.uHov.value.set(D,p.hover.line,p.hover.fill,0),S.uLook.value.set(p.hidden,Math.max(0,H),p.rim),e.setRenderTarget(null),e.setScissorTest(!0),e.setScissor(n.x/d-1,n.y/d-1,n.w/d+2,n.h/d+2),e.render(this.compose.sc,this.quadCam)}finally{e.setScissor(this._sc),e.setScissorTest(z),e.setClearColor(this._cc,W),e.autoClear=k,e.shadowMap.autoUpdate=O,e.shadowMap.needsUpdate=R,e.setRenderTarget(I)}}dispose(){for(const i of["rtMask","rtDist"])this[i]&&(this[i].dispose(),this[i]=null);for(const i of[...this.mats.select,...this.mats.hover,this.distH.m,this.compose.m])i.dispose();for(const i of[this.distH,this.compose])i.sc.children[0].geometry.dispose();this.scene.clear(),this.proxies.clear()}}export{$ as Highlight,E as silhouetteParts};
