import*as o from"three";import{ATMO_GLSL as O,ENV_UV_GLSL as J,CLOUD_SHADOW_GLSL as Q,SkyClouds as ee}from"./clouds.js";import{scanTex as U}from"./models/assets.js";const b={sunrise:.265,afternoon:.6,sunset:.765,blueHour:.795,night:.92},z={stops:[{file:"qwantani_sunrise",k:.177663,hz:1.40716,yaw:-114.08,band:8192,g:1},{file:"qwantani_afternoon",k:.822489,hz:.303955,yaw:0,band:8192,g:1},{file:"qwantani_sunset",k:.189074,hz:1.32223,yaw:32.52,band:8192,g:1},{file:"qwantani_dusk_2",k:.366795,hz:.681579,yaw:37.71,band:4096,g:1},{file:"qwantani_moon_noon",k:.793379,hz:.315108,yaw:-121.82,band:4096,g:1}],TURN:269.5,LO:-10,HI:30,CUT:-2},oe=new URL("../textures/sky/",import.meta.url),V=.235,ae=.79,D=.515,te=o.MathUtils.degToRad(42),ne=o.MathUtils.degToRad(-4),re=6.4;function ue(e){const n=e<D?(e-V)/(2*(D-V)):.5+(e-D)/(2*(ae-D)),a=Math.sin(Math.PI*n),l=te*Math.sign(a)*Math.pow(Math.abs(a),.435),u=n-.5,d=Math.min(1,Math.abs(u)/.5),i=Math.sign(u)*(Math.PI/2+ne)*(1-Math.pow(1-d,re)),s=Math.cos(l);return{dir:new o.Vector3(-Math.sin(i)*s,Math.sin(l),Math.cos(i)*s).normalize(),el:l}}const R=new o.Vector3(-.62,.74,.26).normalize(),I=[{t:b.sunrise,zenith:"#7d9bd0",horizon:"#ffc6a0",ground:"#6e6a5c",halo:"#ffd09a",field:"#62704a",sun:"#ffbd72",sunI:5.6,hemiSky:"#b3bac8",hemiGround:"#5a5c50",hemiI:.46,exposure:1.02,rays:.6,glow:.25,day:.72,belt:"#5a3c4c",cloudSun:"#ffc09a",cloudK:1.8,cloudAmb:.8,cover:.4,haze:"#c4c0c8",fogD:25e-5,fogH:30,dust:.0032,farHaze:.5,shaft:.0011,farTint:"#d8a890",farGlow:.08},{t:b.afternoon,zenith:"#2c66c2",horizon:"#cfe0f2",ground:"#8e9480",halo:"#fff4df",field:"#7b8a58",sun:"#ffdcae",sunI:7.6,hemiSky:"#cfe2f2",hemiGround:"#a89a7c",hemiI:1.55,exposure:.94,rays:.22,glow:0,day:1,belt:"#000000",cloudSun:"#fff7ec",cloudK:3,cloudAmb:.6,cover:.34,haze:"#c9d6e2",fogD:15e-5,fogH:40,dust:8e-4,farHaze:.16,shaft:8e-5,farTint:"#cfe0f2",farGlow:0},{t:b.sunset,zenith:"#33508e",horizon:"#ff9a5a",ground:"#5c4c3c",halo:"#ffa850",field:"#b08c50",sun:"#ffa232",sunI:8.4,hemiSky:"#8aa0d0",hemiGround:"#545444",hemiI:.74,exposure:1.12,rays:.62,glow:.45,day:.7,belt:"#6a3a58",cloudSun:"#ff8a50",cloudK:2.4,cloudAmb:.42,cover:.34,haze:"#9aa0b4",fogD:2e-4,fogH:30,dust:.0017,farHaze:.85,shaft:.0014,farTint:"#e0a07c",farGlow:.12},{t:b.blueHour,zenith:"#1d3a7c",horizon:"#7392c8",ground:"#1d2536",halo:"#7f9ad4",field:"#1d2738",sun:"#8aa6de",sunI:.32,hemiSky:"#5f80c8",hemiGround:"#253049",hemiI:.9,exposure:1.22,rays:0,glow:1,day:.24,belt:"#2a2a50",cloudSun:"#3c4a78",cloudK:.5,cloudAmb:.8,cover:.38,haze:"#5a6c96",fogD:2e-4,fogH:30,dust:0,farHaze:.45,shaft:0,farTint:"#7392c8",farGlow:0},{t:b.night,zenith:"#060a14",horizon:"#121a2a",ground:"#0d0f14",halo:"#1e2840",field:"#1a1c14",sun:"#c2c6cc",sunI:.7,hemiSky:"#7a786e",hemiGround:"#3c3a26",hemiI:.42,exposure:1.55,rays:0,glow:1,day:0,belt:"#000000",cloudSun:"#1c2234",cloudK:.35,cloudAmb:.8,cover:.3,haze:"#151a24",fogD:15e-5,fogH:30,dust:0,farHaze:.3,shaft:0,farTint:"#121a2a",farGlow:0}];I.forEach((e,n)=>{e.hdr=n});const le=["zenith","horizon","ground","halo","field","sun","hemiSky","hemiGround","belt","cloudSun","haze","farTint"],se=["sunI","hemiI","exposure","rays","glow","day","cloudK","cloudAmb","cover","fogD","fogH","dust","farHaze","shaft","farGlow"],N={partlyCloudy:{oc:.1,cover:.52,dark:0,fog:1.2,low:0},cloudy:{oc:1,cover:1.15,dark:.12,fog:2,low:.35},fog:{oc:1,cover:1.3,dark:.08,fog:26,low:.5},haze:{oc:.75,cover:1,dark:.04,fog:7,low:.2},drizzle:{oc:1,cover:1.3,dark:.34,fog:3,low:.55},rain:{oc:1,cover:1.35,dark:.5,fog:4,low:.7},showers:{oc:1,cover:1.15,dark:.42,fog:3,low:.6},thunder:{oc:1,cover:1.12,dark:.78,fog:3.5,low:1},snow:{oc:1,cover:1.3,dark:.16,fog:5,low:.55},sleet:{oc:1,cover:1.3,dark:.36,fog:4,low:.6}},_=Object.freeze({oc:0,cover:0,dark:0,fog:1,low:0});function ye(e){if(!e||typeof e!="object"||!e.condition)return _;const n=Number.isFinite(e.cloudPct)?o.MathUtils.clamp(e.cloudPct,0,100)/100:null;let a=e.condition;if(a==="clear"||a==="mostlyClear")return _;if(a==="wind"){if(n==null||n<.3)return _;a=n>.85?"cloudy":"partlyCloudy"}const l=N[a]||N.cloudy;return a==="partlyCloudy"&&n!=null?{...l,cover:.3+.4*n}:{...l}}const ie=(e,n)=>["oc","cover","dark","fog","low"].every(a=>Math.abs(e[a]-n[a])<1e-4),He=(e,n,a)=>Object.fromEntries(["oc","cover","dark","fog","low"].map(l=>[l,e[l]+(n[l]-e[l])*a])),de=e=>!e||ie(e,_);function ze(e,n){if(de(n))return e;const a=n.oc,l=n.dark,u=o.MathUtils.smoothstep(e.sunEl,-.15,.03)*(1-o.MathUtils.smoothstep(e.sunEl,.2,.45)),d=v=>.2126*v.r+.7152*v.g+.0722*v.b,i=(v,w)=>{const x=d(v);return v.lerp(new o.Color(x,x,x),w)},s=e.horizon.clone(),m=Math.max(d(s),1e-4),c=i(s.clone().multiplyScalar(1/m),Math.min(1,.76+.22*l)).multiplyScalar(m*(.92-.7*l));c.multiply(new o.Color(1-.05*l,1,1+.1*l)),e.deck=c,e.wx={...n},e.sunI*=1-.86*a-.08*a*l,e.sun=e.sun.clone().lerp(new o.Color(1,1,1),.45*a),e.rays*=1-a,e.dust*=1-a,e.shaft*=1-a,e.farGlow*=1-a,e.hemiSky=i(e.hemiSky.clone(),.75*a),e.hemiGround=i(e.hemiGround.clone(),.4*a).multiplyScalar(1-.25*a),e.hemiI*=1+.42*a-.55*a*l,e.exposure*=1+.2*a-.16*a*l;for(const v of["zenith","horizon","halo"])e[v]=e[v].clone().lerp(c,.85*a);e.belt=e.belt.clone().multiplyScalar(1-a);const g=o.MathUtils.clamp(Math.log(n.fog)/Math.log(26),0,1);return e.haze=e.haze.clone().lerp(c.clone().multiplyScalar(1.05),Math.max(a*.8,g)),e.fogD*=n.fog,e.fogH*=1-.35*g,e.farHaze+=(1-e.farHaze)*Math.max(.35*a,g),e.farTint=e.farTint.clone().lerp(c,Math.max(a,g)),e.cover=n.cover,e.fogK=g,e}function Se(e){e=(e%1+1)%1;const n=I;let a=n[n.length-1],l=n[0],u=a.t-1,d=l.t;for(let c=0;c<n.length;c++){const g=n[c],v=n[(c+1)%n.length],w=g.t,x=c+1<n.length?v.t:v.t+1;if(e>=w&&e<x){a=g,l=v,u=w,d=x;break}if(e+1>=w&&e+1<x){a=g,l=v,u=w-1,d=x-1;break}}const i=o.MathUtils.smootherstep(e,u,d),s={k:i,from:a,to:l};for(const c of le)s[c]=new o.Color(a[c]).lerp(new o.Color(l[c]),i);for(const c of se)s[c]=a[c]+(l[c]-a[c])*i;const m=ue(e);return s.sunEl=m.el,s.sunUp=o.MathUtils.smoothstep(Math.sin(m.el),-.01,.05),s.keyDir=R.clone().lerp(m.dir,s.sunUp).normalize(),s.sunDir=m.dir,s}const K=1.6,ce=.8;function be(e,n,a,l){e.near=n,e.far=Math.round(o.MathUtils.clamp(l,0,.05)*1e4)*64+o.MathUtils.clamp(a,.5,63.5)}const j=`
float andonHazeOD( float rho, float H, float y0, float y1, float L ) {
	float dy = y1 - y0;
	return rho * L * ( abs( dy ) > 1e-3 ? H * ( exp( - y0 / H ) - exp( - y1 / H ) ) / dy : exp( - y0 / H ) );
}
float andonHazePh( float mu ) {
	const float g = ${ce.toFixed(3)};
	return 0.02 + 0.98 * ( 1.0 - g * g ) / pow( max( 1.0 + g * g - 2.0 * g * mu, 1e-4 ), 1.5 );
}`;o.ShaderChunk.fog_fragment.includes("ANDON_HAZE")||(o.ShaderChunk.fog_pars_vertex=`
#ifdef USE_FOG
	varying float vFogDepth;
	varying vec3 vFogView;
#endif`,o.ShaderChunk.fog_vertex=`
#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
	vFogView = mvPosition.xyz;
#endif`,o.ShaderChunk.fog_pars_fragment=`
#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	varying vec3 vFogView;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
		${j}
	#endif
#endif`,o.ShaderChunk.fog_fragment=`
#if defined( USE_FOG ) && defined( FOG_EXP2 )
	float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif // ANDON_HAZE`,o.ShaderChunk.opaque_fragment=`
#if defined( USE_FOG ) && ! defined( FOG_EXP2 )
	{ // ANDON_HAZE (sky r1, lib/sky.js): aerial perspective and the sunlit dust, before tone mapping
		vec3 andonHw = ( vec4( vFogView, 0.0 ) * viewMatrix ).xyz; // camera -> fragment, world
		float andonHL = length( andonHw ), andonHy0 = cameraPosition.y, andonHy1 = andonHy0 + andonHw.y;
		float andonHTa = exp( - andonHazeOD( fogNear, mod( fogFar, 64.0 ), andonHy0, andonHy1, andonHL ) );
		float andonHTs = exp( - andonHazeOD( floor( fogFar / 64.0 ) * 1e-4, ${K.toFixed(1)}, andonHy0, andonHy1, andonHL ) );
		vec3 andonHIn = fogColor * ( 1.0 - andonHTa );
		#if NUM_DIR_LIGHTS > 0 && ( defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG ) || defined( TOON ) )
			andonHIn += directionalLights[ 0 ].color * ( andonHazePh( dot( vFogView / max( andonHL, 1e-4 ), directionalLights[ 0 ].direction ) ) * ( 1.0 - andonHTs ) );
		#endif
		outgoingLight = outgoingLight * ( andonHTa * andonHTs ) + andonHIn;
	}
#endif
`+o.ShaderChunk.opaque_fragment);const fe=`
uniform vec4 uHazeP;
uniform vec3 uHazeCol, uHazeSun;
${j}
vec4 andonHaze( vec3 w, vec3 sunDir ) {
	vec3 v = w - cameraPosition;
	float L = length( v );
	float Ta = exp( - andonHazeOD( uHazeP.x, uHazeP.y, cameraPosition.y, w.y, L ) );
	float Ts = exp( - andonHazeOD( uHazeP.z, ${K.toFixed(1)}, cameraPosition.y, w.y, L ) );
	return vec4( uHazeCol * ( 1.0 - Ta ) + uHazeSun * ( andonHazePh( dot( v / max( L, 1e-4 ), sunDir ) ) * ( 1.0 - Ts ) ), Ta * Ts );
}`,Z=`
uniform float uHdr, uHdrMix;
uniform sampler2D tBandA, tBandB, tPanoA, tPanoB;
uniform vec4 uHdrA, uHdrB;
uniform vec3 uHdrEl;
uniform vec2 uBandSize;
uniform vec4 uWx; // v3.12: ( overcast, dark, fog and haze, on )
uniform vec3 uWxDeck; // v3.12: the deck's grey (linear, this sky's units)
// v3.12: the photograph under the weather's deck. Above the land line the sky goes to the deck's grey
// (its own light and dark kept faintly; the sun's disc flattened to a glow); the land below is greyed
// and dimmed (no sun on it) but keeps some colour; fog and haze melt the horizon and the far land into
// the deck's haze. The volumetric deck (lib/clouds.js) is drawn over this.
vec3 andonWx( vec3 c, float el ) {
	const vec3 W3 = vec3( 0.2126, 0.7152, 0.0722 );
	float L = max( dot( c, W3 ), 1e-6 ), Ld = max( dot( uWxDeck, W3 ), 1e-6 );
	float sky = smoothstep( -0.004, 0.06, el ); // (the photographs' land line sits about 0..3 degrees up)
	float Lg = Ld * min( pow( L / Ld, mix( 0.62, 0.2, sky ) ), mix( 2.4, 1.25, uWx.y ) ) * mix( 0.6 - 0.25 * uWx.y, 1.0, sky );
	vec3 o = mix( c, mix( c / L, uWxDeck / Ld, mix( 0.5, 1.0, sky ) ) * Lg, uWx.x );
	return mix( o, uWxDeck * 1.06, uWx.z * exp( - max( el, 0.0 ) * 9.0 ) );
}
vec3 andonHdrTap( sampler2D band, sampler2D pano, vec4 P, float u, float el, float below, float du ) {
	vec3 y;
	if ( P.z > 0.5 && el <= uHdrEl.y ) {
		vec2 uv = vec2( u, ( uHdrEl.y - el ) / ( uHdrEl.y - uHdrEl.x ) );
		float lod = log2( max( du * uBandSize.x * P.w, 1.0 ) ) + below * 70.0; // (P.w: this band's width over the widest)
		y = textureLod( band, uv, lod ).rgb;
	} else {
		vec2 uv = vec2( u, 0.5 - el * 0.3183099 );
		float lod = log2( max( du * 2048.0, 1.0 ) ) + below * 50.0;
		y = textureLod( pano, uv, lod ).rgb;
	}
	return y / max( 1.0 - y, 1.0 / 48.0 ) * P.y;
}
vec3 andonHdr( vec3 d ) {
	float el = asin( clamp( d.y, -1.0, 1.0 ) );
	float th = atan( d.x, - d.z ) * 0.1591549; // 0 north, 0.25 east (read mirrored, see HDRI)
	// the footprint of a pixel along the horizon (for the mip), wrapped at the seam
	float du = max( abs( dFdx( th ) ), abs( dFdy( th ) ) );
	if ( du > 0.5 ) du = 1.0 - du;
	du = max( du, max( abs( dFdx( el ) ), abs( dFdy( el ) ) ) * 0.1591549 );
	float below = max( uHdrEl.z - el, 0.0 );
	float e = max( el, uHdrEl.z );
	vec3 a = andonHdrTap( tBandA, tPanoA, uHdrA, fract( 0.5 - th + uHdrA.x ), e, below, du );
	vec3 c = a;
	if ( uHdrMix > 0.001 ) c = mix( a, andonHdrTap( tBandB, tPanoB, uHdrB, fract( 0.5 - th + uHdrB.x ), e, below, du ), uHdrMix );
	// the valley below the hilltop: the land line's haze, a little deeper further down
	c *= mix( 1.0, 0.82, smoothstep( 0.0, 0.14, below ) );
	if ( uWx.w > 0.5 ) c = andonWx( c, el ); // v3.12: the weather's grade (off: the photograph as it is)
	return c;
}`,q=`
varying vec3 vDir;
void main() {
	vDir = normalize( ( modelMatrix * vec4( position, 0.0 ) ).xyz );
	vec4 p = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
	gl_Position = p.xyww; // at the far plane
}`,$=`
uniform float uExposureComp, uMode, uBlur, uCloudOver;
uniform sampler2D tCloudScreen, tCloudEnv;
uniform vec2 uViewSize;
varying vec3 vDir;
${O}
${J}
${Z}
void main() {
	vec3 d = normalize( vDir );
	vec3 c;
	if ( uHdr > 0.5 ) {
		c = andonHdr( d ) / max( uExposureComp, 1e-4 ); // roofsky: the photographed sky (exposed in its gain)
		// v3.12: the weather's clouds over the photograph: premultiplied ( light, transmittance ), from this
		// view's half-resolution cache (the same tent as below) or, for the reflections, the equirect
		if ( uCloudOver > 0.5 ) {
			vec4 st = vec4( 0.0, 0.0, 0.0, 1.0 );
			if ( uMode > 1.5 ) {
				vec2 uv = gl_FragCoord.xy / uViewSize, o = uBlur / uViewSize;
				st = 0.25 * ( texture2D( tCloudScreen, uv + vec2( 1.3, 0.5 ) * o ) + texture2D( tCloudScreen, uv + vec2( - 0.5, 1.3 ) * o )
					+ texture2D( tCloudScreen, uv + vec2( - 1.3, - 0.5 ) * o ) + texture2D( tCloudScreen, uv + vec2( 0.5, - 1.3 ) * o ) );
			} else if ( uMode > 0.5 && d.y > 0.0 ) st = texture2D( tCloudEnv, andonSkyUV( d ) );
			c = c * st.a + st.rgb;
		}
	}
	else if ( uMode > 1.5 ) {
		// the half-resolution cache, read with a small rotated 4-tap tent (its march's jitter stays
		// grain-free on a fast frame); a full-resolution one (refinement samples) as it is: the samples
		// average many jitters
		vec2 uv = gl_FragCoord.xy / uViewSize, o = uBlur / uViewSize;
		c = 0.25 * ( texture2D( tCloudScreen, uv + vec2( 1.3, 0.5 ) * o ).rgb + texture2D( tCloudScreen, uv + vec2( - 0.5, 1.3 ) * o ).rgb
			+ texture2D( tCloudScreen, uv + vec2( - 1.3, - 0.5 ) * o ).rgb + texture2D( tCloudScreen, uv + vec2( 0.5, - 1.3 ) * o ).rgb );
	}
	else if ( uMode > 0.5 && d.y > 0.0 ) c = texture2D( tCloudEnv, andonSkyUV( d ) ).rgb;
	else c = atmo( d );
	gl_FragColor = vec4( c * uExposureComp, 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;function Ce({quality:e="high"}={}){const n={uZenith:{value:new o.Color},uHorizon:{value:new o.Color},uGround:{value:new o.Color},uHalo:{value:new o.Color},uSunDir:{value:new o.Vector3(0,1,0)},uHaloK:{value:1},uBelt:{value:new o.Color(0,0,0)},uSkyK:{value:3.2},uLow:{value:0}},a=new ee(n,{quality:e}),l={uHdr:{value:0},uHdrMix:{value:0},tBandA:{value:null},tBandB:{value:null},tPanoA:{value:null},tPanoB:{value:null},uHdrA:{value:new o.Vector4},uHdrB:{value:new o.Vector4},uBandSize:{value:new o.Vector2(8192,911)},uHdrEl:{value:new o.Vector3(o.MathUtils.degToRad(z.LO),o.MathUtils.degToRad(z.HI),o.MathUtils.degToRad(z.CUT))},uWx:{value:new o.Vector4},uWxDeck:{value:new o.Color}},u={...n,...l,uExposureComp:{value:1},uMode:{value:0},uCloudOver:{value:0},tCloudScreen:{value:null},tCloudEnv:{value:null},uViewSize:{value:new o.Vector2(1,1)},uBlur:{value:1}},d={tex:[],ok:!1},i=new o.TextureLoader,s=(t,h)=>i.loadAsync(new URL(t,oe).href).then(r=>(r.colorSpace=o.SRGBColorSpace,r.flipY=!1,r.wrapS=o.RepeatWrapping,r.wrapT=o.ClampToEdgeWrapping,r.generateMipmaps=h,r.minFilter=h?o.LinearMipmapLinearFilter:o.LinearFilter,r.magFilter=o.LinearFilter,r.anisotropy=1,r.needsUpdate=!0,r)),m=e!=="low",c=Promise.all(z.stops.map((t,h)=>Promise.all([s(t.file+"-sky.jpg",!0),m?s(t.file+"-band.jpg",!0):null]).then(([r,f])=>{d.tex[h]={pano:r,band:f}}))).then(()=>{d.ok=!0,u.uHdr.value=1,S.last&&S.setLook(...S.last)},t=>{console.warn("[andon] sky photographs did not load; the drawn sky stays",t&&t.message)});let g=new Set;const v=(t,h)=>{const r=new Set([t,h]);for(const f of g)!r.has(f)&&d.tex[f]&&(d.tex[f].pano.dispose(),d.tex[f].band&&d.tex[f].band.dispose());g=r},w=(t,h,r)=>{const f=z.stops[t],p=d.tex[t];return h.set((z.TURN+f.yaw)/360%1,r/f.k,p&&p.band?1:0,f.band/8192),p},x=new o.ShaderMaterial({vertexShader:q,fragmentShader:$,uniforms:u,side:o.BackSide,depthWrite:!1,depthTest:!0,depthFunc:o.LessEqualDepth,toneMapped:!0}),L=new o.SphereGeometry(100,48,24),y=new o.Mesh(L,x);y.frustumCulled=!1,y.renderOrder=100001,y.name="sky",y.userData.noPick=!0;let B=null,k=null;y.onBeforeRender=(t,h,r)=>{y.position.copy(r.position),y.updateMatrixWorld();const f=k&&r===B?2:u.tCloudEnv.value?1:0;u.uMode.value!==f&&(u.uMode.value=f,x.uniformsNeedUpdate=!0)};const E={...u,uMode:{value:0}},A=new o.ShaderMaterial({vertexShader:q,fragmentShader:$,uniforms:E,side:o.BackSide,depthWrite:!1,depthTest:!1,toneMapped:!0}),X=new o.Vector2,Y=t=>.2126*t.r+.7152*t.g+.0722*t.b,W=t=>Y(new o.Color(t.horizon))*1.25/z.stops[t.hdr].hz*z.stops[t.hdr].g,S={mesh:y,uniforms:u,clouds:a,envMaterial:A,ready:c,hdr:d,last:null,setLook(t,h){const r=u;if(S.last=[t,h],d.ok&&t.from&&t.to){const H=t.from.hdr,P=t.to.hdr,G=t.k,C=G<.002,M=w(H,r.uHdrA.value,W(t.from)),F=C?M:w(P,r.uHdrB.value,W(t.to));C&&r.uHdrB.value.copy(r.uHdrA.value),r.tPanoA.value=M.pano,r.tBandA.value=M.band||M.pano,r.tPanoB.value=F.pano,r.tBandB.value=F.band||F.pano,r.uHdrMix.value=C?0:G,v(H,C?H:P)}r.uZenith.value.copy(t.zenith),r.uHorizon.value.copy(t.horizon),r.uGround.value.copy(t.ground),r.uHalo.value.copy(t.halo),r.uSunDir.value.copy(t.sunEl>-.2?t.sunDir:R),r.uHaloK.value=.35+1.2*t.rays,r.uBelt.value.copy(t.belt||new o.Color(0,0,0)).multiplyScalar(o.MathUtils.smoothstep(t.sunEl,-.2,.02)*(1-o.MathUtils.smoothstep(t.sunEl,.12,.4)));const f=o.MathUtils.smoothstep(t.sunEl,-.15,.03)*(1-o.MathUtils.smoothstep(t.sunEl,.2,.45));r.uLow.value=f,r.uSkyK.value=5.6+.6*f,r.uExposureComp.value=1.25;const p=t.wx&&t.deck?t.wx:null;p?(r.uWx.value.set(p.oc,p.dark,t.fogK||0,1),r.uWxDeck.value.copy(t.deck).multiplyScalar(r.uExposureComp.value)):r.uWx.value.set(0,0,0,0),a.setLook(t,h),r.uCloudOver.value=d.ok&&a.over?1:0},prepare(t,h,r=null,f=-1){const p=r||t.getDrawingBufferSize(X),H=y.visible&&(!u.uHdr.value||u.uCloudOver.value)?a.prepare(t,h,p,f):null;B=h,k=H,u.tCloudScreen.value=H,u.uMode.value=H?2:0,u.uViewSize.value.set(p.x,p.y),u.uBlur.value=H&&a.screenRT&&a.screenRT.width>=p.x?0:H&&a.screenRT?Math.max(1,.5*p.x/a.screenRT.width):1},prepareEnv(t){const h=u.uHdr.value&&!u.uCloudOver.value?null:a.envTexture(t);E.tCloudEnv.value=h,E.uMode.value=h?1:0},dispose(){a.dispose(),x.dispose(),A.dispose(),L.dispose();for(const t of d.tex)t&&(t.pano.dispose(),t.band&&t.band.dispose())}};return S}const he=`
varying vec3 vW;
void main() { vec4 w = modelMatrix * vec4( position, 1.0 ); vW = w.xyz; vec4 p = projectionMatrix * viewMatrix * w; gl_Position = vec4( p.xy, p.w * 0.999999, p.w ); }`,ve=`
uniform vec3 uField, uHaze;
uniform sampler2D tGrass; // roofsky: the leafy_grass scan (its luminance only), or null
uniform float uGrassOn;
uniform vec2 uCenter;
uniform float uExposureComp, uDay, uFarHaze;
uniform vec3 uFarTint;
varying vec3 vW;
${O}
${fe}
${Q}
${Z}
float farHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }
float farNoise( vec2 p ) {
	vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( farHash( i ), farHash( i + vec2( 1, 0 ) ), f.x ), mix( farHash( i + vec2( 0, 1 ) ), farHash( i + vec2( 1, 1 ) ), f.x ), f.y );
}
void main() {
	float d = length( vW.xz - uCenter );
	// light r5: fields and hedgerows, not a flat colour: soft low-frequency patches, then the haze
	float n = farNoise( vW.xz * 0.045 ) * 0.6 + farNoise( vW.xz * 0.13 + 7.3 ) * 0.4;
	vec3 field = uField * ( 0.82 + 0.36 * n );
	// (sky r1) mown stripes and the cloud shadows the plot gets (most of the field's light is the sun's)
	field *= 0.94 + 0.06 * sin( dot( vW.xz, vec2( 0.62, 0.78 ) ) * 1.1 + n * 2.0 );
	field *= mix( 1.0, andonCloudShadow( vW, uSunDir, uDay ), 0.85 );
	// (roofsky) real turf, not a flat colour: the grass scan's light and dark at two scales (its mean is
	// its last mip), and pastures in slightly different greens and straw a few tens of metres across
	if ( uGrassOn > 0.5 ) {
		const vec3 W3 = vec3( 0.2126, 0.7152, 0.0722 );
		float gm = max( dot( textureLod( tGrass, vec2( 0.5 ), 10.0 ).rgb, W3 ), 1e-3 );
		float g1 = dot( texture2D( tGrass, vW.xz * 0.5 ).rgb, W3 ) / gm, g2 = dot( texture2D( tGrass, vW.xz * 0.083 + 0.37 ).rgb, W3 ) / gm;
		field *= clamp( mix( 1.0, g1, 0.45 ) * mix( 1.0, g2, 0.35 ), 0.55, 1.5 );
		float pa = farNoise( vW.xz * 0.018 + 3.1 ), pb = farNoise( vW.xz * 0.0071 - 9.4 );
		field *= mix( vec3( 0.9, 1.03, 0.9 ), vec3( 1.1, 1.0, 0.78 ), smoothstep( 0.3, 0.75, pa ) ) * ( 0.9 + 0.2 * pb );
	}
	vec4 hz = andonHaze( vW, uSunDir );
	vec3 c = field * hz.a + hz.rgb;
	// (sky r3) distant land melts into the sky's own horizon in that direction (gold toward a low sun,
	// rose and blue opposite it): the valley haze a few hundred metres out, and the rim seamless
	vec3 v = vW - cameraPosition;
	vec3 hzn = atmo( normalize( vec3( v.x, 0.0, v.z ) ) );
	// (roofsky) with the photographed sky: what it shows past this spot (the valley's haze below the land)
	vec3 bg = uHdr > 0.5 ? andonHdr( normalize( v ) ) : hzn;
	// (roofsky: under a photographed sky the land keeps its colour further out: the photograph's own
	// distance carries the depth, and the crest stands clear against it)
	c = mix( c, mix( hzn, uFarTint, 0.6 * uLow ), uHdr > 0.5 ? uFarHaze * 0.45 * smoothstep( 25.0, 160.0, d ) : uFarHaze * smoothstep( 6.0, 52.0, d ) );
	// toward a low sun the distant haze glows (forward scattering over hundreds of metres of air)
	vec3 vh = normalize( vec3( v.x, 0.0, v.z ) ), sh = normalize( vec3( uSunDir.x, 0.0, uSunDir.z ) + 1e-5 );
	c += uHazeSun * ( uHazeP.w * pow( max( dot( vh, sh ), 0.0 ), 4.0 ) * smoothstep( 8.0, 60.0, d ) * smoothstep( 0.0, 0.08, uSunDir.y ) );
	c = mix( c, bg, uHdr > 0.5 ? smoothstep( 110.0, 285.0, d ) : smoothstep( 60.0, 93.0, d ) ); // (roofsky: it runs on over the crest and melts into the photograph)
	gl_FragColor = vec4( c * uExposureComp, 1.0 );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,T=105,pe=300,me=e=>e>T?42e-5*(e-T)*(e-T):0;function ge(){const e=[0,8,16,24,32,40,50,60,70,80,90,100,T,118,132,150,172,198,230,265,pe],n=128,a=[],l=[];for(let i=0;i<e.length;i++)for(let s=0;s<(i?n:1);s++){const m=s/n*Math.PI*2;a.push(Math.cos(m)*e[i],-me(e[i]),Math.sin(m)*e[i])}const u=(i,s)=>i===0?0:1+(i-1)*n+s%n;for(let i=0;i<e.length-1;i++)for(let s=0;s<n;s++){if(i===0){l.push(0,u(1,s+1),u(1,s));continue}l.push(u(i,s),u(i,s+1),u(i+1,s+1),u(i,s),u(i+1,s+1),u(i+1,s))}const d=new o.BufferGeometry;return d.setAttribute("position",new o.Float32BufferAttribute(a,3)),d.setIndex(l),d.computeVertexNormals(),d}function Me(e=null){const n=e?e.uniforms:{uZenith:{value:new o.Color},uHorizon:{value:new o.Color},uGround:{value:new o.Color},uHalo:{value:new o.Color},uSunDir:{value:new o.Vector3(0,1,0)},uHaloK:{value:1},uBelt:{value:new o.Color},uSkyK:{value:3},uLow:{value:0}},a={uZenith:n.uZenith,uHorizon:n.uHorizon,uGround:n.uGround,uHalo:n.uHalo,uSunDir:n.uSunDir,uHaloK:n.uHaloK,uBelt:n.uBelt,uSkyK:n.uSkyK,uLow:n.uLow,...e?Object.fromEntries(["uHdr","uHdrMix","tBandA","tBandB","tPanoA","tPanoB","uHdrA","uHdrB","uBandSize","uHdrEl","uWx","uWxDeck"].map(d=>[d,e.uniforms[d]])):{uHdr:{value:0},uHdrMix:{value:0},tBandA:{value:null},tBandB:{value:null},tPanoA:{value:null},tPanoB:{value:null},uHdrA:{value:new o.Vector4},uHdrB:{value:new o.Vector4},uBandSize:{value:new o.Vector2(1,1)},uHdrEl:{value:new o.Vector3},uWx:{value:new o.Vector4},uWxDeck:{value:new o.Color}},uField:{value:new o.Color},uHaze:{value:new o.Color},uCenter:{value:new o.Vector2},uExposureComp:{value:1},uDay:{value:0},uFarHaze:{value:.3},uFarTint:{value:new o.Color},tGrass:{value:U("leafy_grass","color")},uGrassOn:{value:U("leafy_grass","color")?1:0},uHazeP:{value:new o.Vector4(0,8,0,0)},uHazeCol:{value:new o.Color},uHazeSun:{value:new o.Color}},l=new o.ShaderMaterial({vertexShader:he,fragmentShader:ve,uniforms:a,toneMapped:!0,depthWrite:!0,depthTest:!0,depthFunc:o.LessEqualDepth}),u=new o.Mesh(ge(),l);return u.name="far-ground",u.frustumCulled=!1,u.renderOrder=1e5,u.userData.noPick=!0,{mesh:u,uniforms:a}}export{K as DUST_H,T as FAR_CREST,pe as FAR_R,ce as HAZE_G,fe as HAZE_GLSL,z as HDRI,Z as HDR_GLSL,R as MOON_DIR,b as TIME_STOPS,_ as WX_NONE,ze as applyWeather,Me as createFarGround,Ce as createSky,be as encodeFog,me as farDrop,ue as sunDirection,Se as timeLook,ye as weatherSky,He as wxLerp,ie as wxSame};
