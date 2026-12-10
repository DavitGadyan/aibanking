import*as a from"three";const w=`
uniform vec3 uZenith, uHorizon, uGround, uHalo, uSunDir, uBelt;
uniform float uHaloK, uSkyK, uLow;
vec3 atmo( vec3 d ) {
	float h = d.y, hp = max( h, 0.0 );
	float mu = dot( d, uSunDir ), side = 0.5 + 0.5 * mu;
	// the horizon: the look's colour toward the sun; with a low sun, cooler and paler opposite it
	vec3 hzn = mix( uHorizon, mix( uHorizon, uZenith, 0.5 ) * 1.12 + vec3( 0.02 ), ( 1.0 - side ) * ( 1.0 - side ) * uLow );
	// the zenith over it: the horizon's colour lives in the lowest few degrees (more so at a low sun)
	vec3 c = mix( hzn, uZenith, 1.0 - exp( - hp * uSkyK * mix( 1.0, 0.7, side * uLow ) ) );
	// a low sun: the cool Rayleigh sky (pale low down, deep overhead) plus the sun's warm glow, orange on
	// the horizon and gold higher up, broad toward the sun and a thin band opposite it (added, not
	// mixed: mixing orange into blue gave a flat mauve)
	if ( uLow > 0.0 ) {
		vec3 cool = mix( uZenith * 1.8 + vec3( 0.02, 0.025, 0.04 ), uZenith, 1.0 - exp( - hp * 3.0 ) );
		float s4 = side * side * side;
		float wk = exp( - hp * mix( 11.0, 2.2, s4 ) ) * mix( 0.18, 1.2, s4 );
		vec3 warm = mix( uHorizon, uHalo * 0.85 + vec3( 0.12, 0.09, 0.03 ), clamp( hp * 3.0, 0.0, 1.0 ) ) * wk;
		c = mix( c, cool * ( 1.0 - 0.8 * min( wk, 1.0 ) ) + warm, uLow );
	}
	// a pale, whiter aerial-haze band right on the horizon
	c = mix( c, hzn * 1.05 + vec3( 0.015 ), exp( - hp * 30.0 ) * 0.45 );
	// the Belt of Venus: opposite a low sun a pink band over the blue-grey earth shadow
	float anti = clamp( - mu, 0.0, 1.0 );
	c += uBelt * anti * smoothstep( 0.02, 0.08, hp ) * exp( - hp * 7.0 );
	c *= 1.0 - min( 0.35, 0.6 * dot( uBelt, vec3( 0.33 ) ) ) * anti * ( 1.0 - smoothstep( 0.0, 0.05, hp ) );
	// the sun's halo (Mie scattering): wide and soft, no disc, brightest near the horizon
	float s = max( mu, 0.0 );
	c += uHalo * uHaloK * ( 0.4 * pow( s, 12.0 ) + 0.32 * pow( s, 60.0 ) + 0.22 * pow( s, 420.0 ) ) * smoothstep( -0.25, 0.05, h );
	if ( h < 0.0 ) c = mix( c, uGround, smoothstep( 0.0, 0.05, - h ) );
	return c;
}`,F=`
vec2 andonSkyUV( vec3 d ) {
	return vec2( atan( d.z, d.x ) * 0.1591549 + 0.5, sqrt( clamp( asin( clamp( d.y, 0.0, 1.0 ) ) * 0.6366198, 0.0, 1.0 ) ) );
}`,z=`
float andonCsHash( vec2 p ) { vec3 p3 = fract( vec3( p.xyx ) * 0.1031 ); p3 += dot( p3, p3.yzx + 33.33 ); return fract( ( p3.x + p3.y ) * p3.z ); }
float andonCsNoise( vec2 x ) {
	vec2 i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( andonCsHash( i ), andonCsHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( andonCsHash( i + vec2( 0.0, 1.0 ) ), andonCsHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}
float andonCloudShadow( vec3 p, vec3 sunW, float day ) {
	float k = day * smoothstep( 0.32, 0.55, sunW.y ); // a low sun: off (they'd be long, faint smears)
	if ( k <= 0.001 ) return 1.0;
	vec2 q = ( p.xz + sunW.xz / max( sunW.y, 0.2 ) * ( 240.0 - p.y ) ) * ( 1.0 / 88.0 ) + vec2( 32.41, 6.85 ); // (an offset that keeps the demo home in sun at the afternoon stop)
	float n = andonCsNoise( q ) * 0.62 + andonCsNoise( q * 2.07 + 5.1 ) * 0.38; // (sky r6, perf: two octaves; every lit fragment pays for it)
	return 1.0 - 0.6 * k * smoothstep( 0.6, 0.76, n );
}`,x=`
varying vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`,g=`
precision highp float;
uniform float uZ;
varying vec2 vUv;
uvec3 pcg3( uvec3 v ) {
	v = v * 1664525u + 1013904223u;
	v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
	v ^= v >> 16u;
	v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
	return v;
}
vec3 hash33( vec3 p ) { return vec3( pcg3( uvec3( ivec3( p ) + 4096 ) ) ) * ( 1.0 / 4294967295.0 ); }
float worley( vec3 p, float fr ) {
	vec3 x = p * fr, id = floor( x ), f = fract( x );
	float md = 1.0;
	for ( int k = -1; k <= 1; k ++ ) for ( int j = -1; j <= 1; j ++ ) for ( int i = -1; i <= 1; i ++ ) {
		vec3 o = vec3( float( i ), float( j ), float( k ) );
		vec3 d = o + hash33( mod( id + o, fr ) ) - f;
		md = min( md, dot( d, d ) );
	}
	return clamp( 1.0 - sqrt( md ), 0.0, 1.0 );
}
float gradN( vec3 p, float fr ) {
	vec3 x = p * fr, i = floor( x ), f = fract( x );
	vec3 u = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 );
	#define GN( o ) dot( hash33( mod( i + o, fr ) ) * 2.0 - 1.0, f - o )
	float a = GN( vec3( 0, 0, 0 ) ), b = GN( vec3( 1, 0, 0 ) ), c = GN( vec3( 0, 1, 0 ) ), d = GN( vec3( 1, 1, 0 ) );
	float e = GN( vec3( 0, 0, 1 ) ), g = GN( vec3( 1, 0, 1 ) ), h = GN( vec3( 0, 1, 1 ) ), k = GN( vec3( 1, 1, 1 ) );
	return mix( mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y ), mix( mix( e, g, u.x ), mix( h, k, u.x ), u.y ), u.z );
}
float remap( float v, float a, float b, float c, float d ) { return c + ( v - a ) / ( b - a ) * ( d - c ); }
void main() {
	vec3 p = vec3( vUv, uZ );
	float w4 = worley( p, 4.0 ), w8 = worley( p, 8.0 ), w16 = worley( p, 16.0 ), w32 = worley( p, 32.0 );
	float pn = gradN( p, 4.0 ) * 0.6 + gradN( p, 8.0 ) * 0.28 + gradN( p, 16.0 ) * 0.12;
	pn = clamp( pn * 0.85 + 0.5, 0.0, 1.0 );
	float wf = w4 * 0.625 + w8 * 0.25 + w16 * 0.125;
	float pw = clamp( remap( pn, 0.0, 1.0, wf, 1.0 ), 0.0, 1.0 );
	gl_FragColor = vec4( pw, w8 * 0.625 + w16 * 0.25 + w32 * 0.125, w16 * 0.75 + w32 * 0.25, w32 );
}`,b=`
precision highp float;
precision highp sampler3D;
uniform sampler3D tNoise;
uniform mat4 uInvVP;
uniform vec3 uCamPos;
uniform float uMode, uFrame, uCover, uDens, uOn, uOver, uWxUp, uDeckE, uSteps, uFadeD, uScale;
uniform vec3 uCloudSun, uAmbTop, uAmbBot, uDeck;
uniform vec2 uWind, uLayer;
varying vec2 vUv;
${w}
const float RE = 6371000.0;
#define HB uLayer.x
#define HT uLayer.y
// distance along d (d.y: its rise) to the shell h metres up, from the ground (no cancellation)
float tShell( float dy, float h ) { float b = RE * dy, c = h * ( 2.0 * RE + h ); return c / ( b + sqrt( b * b + c ) ); }
float remap( float v, float a, float b, float c, float d ) { return c + ( v - a ) / ( b - a ) * ( d - c ); }
float hg( float mu, float g ) { float g2 = g * g; return ( 1.0 - g2 ) / pow( max( 1.0 + g2 - 2.0 * g * mu, 1e-4 ), 1.5 ); }
// the noise volume's Perlin-Worley channel spans about 0.58..0.88 (5th..95th percentile): spread to 0..1
float pwN( float r ) { return clamp( ( r - 0.6 ) * 3.6, 0.0, 1.0 ); }
float cloudD( vec3 p, float hf, bool fine ) {
	// coverage varies over tens of kilometres: clear gaps between groups of clouds
	float wc = pwN( 0.5 * ( texture( tNoise, vec3( p.xz * ( 1.0 / 58000.0 ) + uWind * 0.31, 0.37 ) ).r + texture( tNoise, vec3( p.xz * ( 1.0 / 23000.0 ) + uWind * 0.53 + 0.29, 0.81 ) ).r ) );
	float cov = clamp( uCover + ( wc - 0.55 ) * 0.7, 0.0, max( 0.9, uCover ) ); // (v3.12: a cover over 1 closes into a deck)
	// the condensation level wanders a little from cloud to cloud (no ruled rows of flat bases)
	hf -= ( texture( tNoise, vec3( p.xz * ( 1.0 / 9000.0 ) + uWind * 0.7, 0.71 ) ).g - 0.47 ) * 0.22;
	// (sky r3) the noise squeezed vertically, so a cloud's shape changes within the layer's height (a
	// shape that barely changed with height left every cloud a stack of flat shelves)
	vec4 n = texture( tNoise, vec3( p.x, p.y * 2.7, p.z ) * ( uScale / 7200.0 ) + vec3( uWind.x, 0.13, uWind.y ) ); // (v3.12 uScale: a deck's cells are smaller than cumulus)
	float fb = n.g * 0.625 + n.b * 0.25 + n.a * 0.125;
	float base = pwN( n.r ) * 0.8 + ( fb - 0.47 ) * 0.6;
	// cumulus: flat bases (a sharp ramp at the condensation level); the noise's own contour rounds the
	// tops, under a ceiling that rises with the cover
	float bot = smoothstep( 0.0, 0.035, hf );
	float tk = mix( 0.4, 0.82, cov );
	float top = 1.0 - smoothstep( tk * 0.35, tk, hf );
	float d = clamp( remap( base * bot * mix( 0.55, 1.0, top ) - ( 1.0 - top ) * 0.25, 1.0 - cov, 1.0, 0.0, 1.0 ), 0.0, 1.0 );
	if ( fine && d > 0.0 ) {
		vec3 e = texture( tNoise, vec3( p.x, p.y * 1.6, p.z ) * ( uScale / 950.0 ) + vec3( uWind.y, 0.0, uWind.x ) * 2.7 ).gba;
		float ef = e.x * 0.625 + e.y * 0.25 + e.z * 0.125;
		ef = mix( 1.0 - ef, ef, clamp( hf * 4.0, 0.0, 1.0 ) ); // wispy bases, billowed tops
		d = clamp( remap( d, ef * 0.58, 1.0, 0.0, 1.0 ), 0.0, 1.0 );
	}
	return d;
}
void main() {
	vec3 rd;
	if ( uMode < 0.5 ) {
		vec4 a = uInvVP * vec4( vUv * 2.0 - 1.0, 1.0, 1.0 );
		rd = normalize( a.xyz / a.w - uCamPos );
	} else {
		float az = ( vUv.x - 0.5 ) * 6.2831853, el = vUv.y * vUv.y * 1.5707963;
		rd = vec3( cos( el ) * cos( az ), sin( el ), cos( el ) * sin( az ) );
	}
	if ( uOver > 0.5 && ( uOn < 0.5 || rd.y < 0.004 ) ) { gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 ); return; } // (v3.12: nothing over the photograph)
	vec3 sky = uOver > 0.5 ? vec3( 0.0 ) : atmo( rd );
	if ( uOn < 0.5 || rd.y < 0.004 ) { gl_FragColor = vec4( sky, 1.0 ); return; }
	float alt = max( uCamPos.y, 0.0 );
	float t0 = tShell( rd.y, HB - alt ), t1 = min( tShell( rd.y, HT - alt ), t0 + 9000.0 );
	int N = int( uSteps );
	float dt = ( t1 - t0 ) / float( N );
	float j = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) + uFrame * 0.618034 );
	float mu = dot( rd, uSunDir );
	// dual-lobe phase (a bright silver lining toward the sun, a little back-scatter), and softer
	// lobes for the light scattered more than once
	float ph0 = mix( hg( mu, 0.7 ), hg( mu, -0.2 ), 0.32 ), ph1 = mix( hg( mu, 0.35 ), hg( mu, -0.12 ), 0.35 ), ph2 = mix( hg( mu, 0.18 ), 1.0, 0.6 );
	vec3 Ls = normalize( mix( uSunDir, vec3( 0.0, 1.0, 0.0 ), uWxUp ) + vec3( 0.0, 0.0001, 0.0 ) );
	float T = 1.0, tw = 0.0, ws = 0.0;
	vec3 S = vec3( 0.0 );
	const float SIG = 0.05;
	for ( int i = 0; i < 64; i ++ ) {
		if ( i >= N ) break;
		float t = t0 + ( float( i ) + j ) * dt;
		float h = t * rd.y + t * t * ( 0.5 / RE ) + alt;
		float hf = ( h - HB ) / ( HT - HB );
		if ( hf < 0.0 || hf > 1.0 ) continue;
		vec3 p = vec3( rd.x * t, h, rd.z * t );
		float d = cloudD( p, hf, true ) * uDens;
		if ( d < 0.004 ) continue;
		// light: optical depth toward the sun (steps growing outward)
		float od = 0.0, ls = 55.0;
		vec3 lp = p;
		for ( int k = 0; k < 6; k ++ ) {
			lp += Ls * ls;
			float lh = ( lp.y - HB ) / ( HT - HB );
			if ( lh > 1.0 ) break;
			if ( lh > 0.0 ) od += cloudD( lp, lh, k < 2 ) * uDens * ls * ( k == 5 ? 0.7 : 1.0 );
			ls *= 1.95;
		}
		float tl = od * SIG;
		float ms = exp( - tl ) * ph0 + 0.32 * exp( - tl * 0.38 ) * ph1 + 0.1 * exp( - tl * 0.14 ) * ph2;
		// the powder effect: the thin outer skin facing away from the sun stays darker
		float pw = mix( 1.0, 1.0 - exp( - d * SIG * 300.0 ), 0.45 * ( 0.5 - 0.5 * mu ) );
		vec3 Li = uCloudSun * ms * pw + mix( uAmbBot, uAmbTop, hf );
		if ( uOver > 0.5 ) Li += uDeck / ( 1.0 + tl * uDeckE ); // v3.12: an overcast deck's daylight, diffused down through the column above (two-stream: thinner, brighter)
		float tr = exp( - d * SIG * dt );
		S += T * Li * ( 1.0 - tr );
		tw += T * ( 1.0 - tr ) * t; ws += T * ( 1.0 - tr );
		T *= tr;
		if ( T < 0.012 ) break;
	}
	// aerial perspective: far clouds melt into the horizon haze
	float tm = ws > 1e-4 ? tw / ws : t0;
	float f = exp( - tm / uFadeD );
	if ( uOver > 0.5 ) { gl_FragColor = vec4( S * f, 1.0 - f * ( 1.0 - T ) ); return; } // (v3.12: over the photograph's own haze)
	vec3 c = mix( sky, sky * T + S, f );
	gl_FragColor = vec4( c, 1.0 );
}`,y=2.5,S=10,C=32,k=5,T=.12,M=1.6;class L{constructor(t,{quality:s="high"}={}){this.quality=s,this.on=s!=="low",this.quadCam=new a.OrthographicCamera(-1,1,1,-1,0,1),this.uniforms={...t,tNoise:{value:null},uInvVP:{value:new a.Matrix4},uCamPos:{value:new a.Vector3},uMode:{value:0},uFrame:{value:0},uCover:{value:.42},uDens:{value:1},uOn:{value:1},uCloudSun:{value:new a.Color(1,1,1)},uAmbTop:{value:new a.Color(.4,.5,.7)},uAmbBot:{value:new a.Color(.3,.3,.3)},uWind:{value:new a.Vector2},uOver:{value:0},uWxUp:{value:0},uDeck:{value:new a.Color(0,0,0)},uDeckE:{value:.02},uSteps:{value:44},uFadeD:{value:21e3},uLayer:{value:new a.Vector2(1300,2900)},uScale:{value:1}},this.over=!1;const e=(n,l)=>{const u=new a.ShaderMaterial({vertexShader:x,fragmentShader:n,uniforms:l,depthTest:!1,depthWrite:!1,toneMapped:!1}),o=new a.Mesh(new a.PlaneGeometry(2,2),u);o.frustumCulled=!1;const r=new a.Scene;return r.add(o),{m:u,sc:r}};this.march=e(b,this.uniforms),this.noiseRT=null,this.screenRT=null,this.envRT=null,this.version=0,this._envVer=-1,this._vp=new a.Matrix4,this._v=new a.Vector3}setLook(t,s){const e=this.uniforms,n=t.cloudSun||t.sun;e.uCloudSun.value.copy(n).multiplyScalar(t.cloudK??1.2);const l=t.cloudAmb??1;e.uAmbTop.value.copy(t.zenith).multiplyScalar(.75*l).add(new a.Color(t.horizon).multiplyScalar(.38*l));const u=1-a.MathUtils.smoothstep(t.sunEl,.2,.5);e.uAmbBot.value.copy(t.horizon).multiplyScalar(.3*l).add(new a.Color(t.ground).multiplyScalar(.2*l)).lerp(new a.Color(t.zenith).multiplyScalar(.55*l),.35+.3*u),e.uCover.value=t.cover??.42,e.uDens.value=1.9,e.uOn.value=this.on&&(t.cover??.42)>.01?1:0;const o=t.wx&&t.deck&&t.wx.cover>.01?t.wx:null;if(this.over=!!o&&this.on,e.uOver.value=this.over?1:0,!this.over&&this._overCaches){for(const r of Object.values(this._overCaches))r.rt.dispose(),r.fast&&r.fast.dispose();this._overCaches=null}if(o){const r=o.oc,h=t.deck;e.uCover.value=o.cover,e.uOn.value=this.on?1:0,e.uDens.value=1.9*(1+.6*o.low*r),e.uLayer.value.set(1300-650*o.low,2900-500*o.low),e.uFadeD.value=21e3/(1+.12*(o.fog-1)),e.uWxUp.value=.85*r,e.uCloudSun.value.multiplyScalar(1-.8*r),e.uAmbTop.value.lerp(h.clone().multiplyScalar(.45),r),e.uAmbBot.value.lerp(h.clone().multiplyScalar(.18*(1-.6*o.dark)),r),e.uDeck.value.copy(h).multiplyScalar(k*r),e.uDeckE.value=T*(1+1.5*o.dark),e.uScale.value=1+M*r}else e.uWxUp.value=0,e.uDeck.value.setRGB(0,0,0),e.uLayer.value.set(1300,2900),e.uFadeD.value=21e3,e.uScale.value=1;e.uWind.value.set(.21+s*.9,.57+s*.35),this.version++}_ensureNoise(t){if(this.noiseRT||!this.on)return;const s=128,e=new a.WebGL3DRenderTarget(s,s,s,{depthBuffer:!1}),n=e.texture;n.format=a.RGBAFormat,n.type=a.UnsignedByteType,n.minFilter=a.LinearFilter,n.magFilter=a.LinearFilter,n.wrapS=n.wrapT=n.wrapR=a.RepeatWrapping,n.generateMipmaps=!1;const l=new a.ShaderMaterial({vertexShader:x,fragmentShader:g,uniforms:{uZ:{value:0}},depthTest:!1,depthWrite:!1,toneMapped:!1}),u=new a.Mesh(new a.PlaneGeometry(2,2),l);u.frustumCulled=!1;const o=new a.Scene;o.add(u);const r=t.getRenderTarget();for(let h=0;h<s;h++)l.uniforms.uZ.value=(h+.5)/s,t.setRenderTarget(e,h),t.render(o,this.quadCam);t.setRenderTarget(r),l.dispose(),u.geometry.dispose(),this.noiseRT=e,this.uniforms.tNoise.value=n}_run(t,s,e=!1){const n=t.getRenderTarget(),l=t.getActiveCubeFace(),u=t.getActiveMipmapLevel(),o=t.autoClear;t.setRenderTarget(s),e&&(t.autoClear=!1);try{t.render(this.march.sc,this.quadCam)}finally{t.autoClear=o,t.setRenderTarget(n,l,u)}}envTexture(t){if(!this.on)return null;if(this._ensureNoise(t),this.envRT||(this.envRT=new a.WebGLRenderTarget(768,192,{type:a.HalfFloatType,minFilter:a.LinearFilter,magFilter:a.LinearFilter,depthBuffer:!1,generateMipmaps:!1,wrapS:a.RepeatWrapping})),this._envVer!==this.version){const s=this.uniforms;s.uMode.value=1,s.uFrame.value=0,s.uSteps.value=44,this._run(t,this.envRT),this._envVer=this.version}return this.envRT.texture}skyInView(t,s=-.002){t.updateMatrixWorld();const e=this._vp.copy(t.projectionMatrix).invert().premultiply(t.matrixWorld),n=this._v;let l=-1;for(const[u,o]of[[-1,1],[1,1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1]])n.set(u,o,1).applyMatrix4(e).sub(t.position).normalize(),l=Math.max(l,n.y);return l>s}prepare(t,s,e,n=-1){if(!this.on||!e||!this.skyInView(s))return null;this._ensureNoise(t);const l=this.over,u=l||n<0?2:1,o=Math.max(1,Math.ceil(e.x/u)),r=Math.max(1,Math.ceil(e.y/u)),h=l?this._overCaches||(this._overCaches={}):this._caches||(this._caches={});let i=h[u];(!i||i.rt.width!==o||i.rt.height!==r)&&(i&&i.rt.dispose(),i=h[u]={rt:new a.WebGLRenderTarget(o,r,{type:a.HalfFloatType,minFilter:a.LinearFilter,magFilter:a.LinearFilter,depthBuffer:!1,generateMipmaps:!1}),key:new Float64Array(20),ver:-1,n:0,seq:-2,fresh:!1}),this.screenRT=i.rt;const p=this._vp.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse);if(l)return this._prepareOver(t,s,i,p,n,e);const d=n>=0?n:0;let v=i.ver===this.version&&i.key[16]===d;for(let f=0;f<16&&v&&!(n>=0);f++)Math.abs(i.key[f]-p.elements[f])>1e-7*(1+Math.abs(p.elements[f]))&&(v=!1);if(v&&n>=0)for(let f=0;f<16&&v;f++)Math.abs(i.key[f]-p.elements[f])>.001*(1+Math.abs(p.elements[f]))&&(v=!1);if(!v){const f=this.uniforms;f.uMode.value=0,f.uFrame.value=d,f.uSteps.value=44,f.uInvVP.value.copy(p).invert(),f.uCamPos.value.setFromMatrixPosition(s.matrixWorld),this._run(t,i.rt);for(let c=0;c<16;c++)i.key[c]=p.elements[c];i.key[16]=d,i.ver=this.version}return i.rt.texture}_prepareOver(t,s,e,n,l,u){const o=s.matrixWorld.elements,r=s.projectionMatrix.elements,h=e.key;let i=e.ver!==this.version;for(let c=0;c<16&&!i;c++)Math.abs(h[c]-o[c])>1e-6*(1+Math.abs(o[c]))&&(i=!0);!i&&(Math.abs(h[16]-r[0])>1e-6*Math.abs(r[0])||Math.abs(h[17]-r[5])>1e-6*Math.abs(r[5])||Math.abs(h[18]-r[8])>y/u.x||Math.abs(h[19]-r[9])>y/u.y)&&(i=!0);const p=()=>(this.screenRT=e.n?e.rt:e.fast,this.screenRT.texture);if(!i){if(l<0)return p();if(e.fresh)return e.fresh=!1,e.seq=l,p();if(e.seq===l||e.n>=S)return p()}if(i){const c=Math.max(1,Math.ceil(u.x/3)),m=Math.max(1,Math.ceil(u.y/3));(!e.fast||e.fast.width!==c||e.fast.height!==m)&&(e.fast&&e.fast.dispose(),e.fast=new a.WebGLRenderTarget(c,m,{type:a.HalfFloatType,minFilter:a.LinearFilter,magFilter:a.LinearFilter,depthBuffer:!1,generateMipmaps:!1}))}const d=this.uniforms,v=this.march.m,f=l>=0?l:Math.floor(Math.abs(o[12]*13.17+o[13]*7.71+o[14]*3.31+o[8]*101.3+o[9]*37.9)*1e3)%997;if(d.uMode.value=0,d.uFrame.value=f,d.uSteps.value=i?C:44,d.uInvVP.value.copy(n).invert(),d.uCamPos.value.setFromMatrixPosition(s.matrixWorld),i)this._run(t,e.fast);else{v.blending=a.CustomBlending,v.blendEquation=a.AddEquation,v.blendSrc=v.blendSrcAlpha=a.ConstantAlphaFactor,v.blendDst=v.blendDstAlpha=a.OneMinusConstantAlphaFactor,v.blendAlpha=1/(e.n+1);try{this._run(t,e.rt,!0)}finally{v.blending=a.NoBlending}}if(i){for(let c=0;c<16;c++)h[c]=o[c];h[16]=r[0],h[17]=r[5],h[18]=r[8],h[19]=r[9],e.ver=this.version,e.n=0,e.fresh=l<0}else e.n++;return e.seq=l,p()}dispose(){for(const t of["noiseRT","envRT"])this[t]&&(this[t].dispose(),this[t]=null);for(const t of[...Object.values(this._caches||{}),...Object.values(this._overCaches||{})])t.rt.dispose(),t.fast&&t.fast.dispose();this._caches=null,this._overCaches=null,this.screenRT=null,this.march.m.dispose(),this.march.sc.children[0].geometry.dispose()}}export{w as ATMO_GLSL,z as CLOUD_SHADOW_GLSL,F as ENV_UV_GLSL,L as SkyClouds};
