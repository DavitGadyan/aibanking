import*as m from"three";import{ROOM_CODE_STRIDE as L}from"./materials.js";const U=.4,M=1.333,C=.018,I=.002,H=2.6,Y=6e-4,w=e=>Number.isInteger(e)?e.toFixed(1):String(+e.toFixed(6)),D=([e,o])=>`vec2( ${w(e)}, ${w(o)} )`;function E(e,o){for(let r=0;r<e.length-1;r++){const[a,t]=e[r],[l,n]=e[r+1];if(o>=n&&o<=t+1e-9)return l+(a-l)*(o-n)/Math.max(1e-9,t-n)}return o>e[0][1]?e[0][0]:e[e.length-1][0]}function q(e){let o=`float wR( float y ) {
	float o = `+w(e[e.length-1][0])+`;
`,r=!0;for(let a=0;a<e.length-1;a++){const[t,l]=e[a],[n,f]=e[a+1];if(l-f<1e-6)continue;const u=`( y - ${w(f)} ) / ${w(l-f)}`;o+=`	${r?"":"else "}if ( y >= ${w(f)} ) o = mix( ${w(n)}, ${w(t)}, ${r?`min( ${u}, 1.0 )`:u} );
`,r=!1}return o+`	return max( wRad + o, 0.0 );
}
`}function V(e){const o=[];for(let l=0;l<e.length-1;l++){const[n,f]=e[l],[u,s]=e[l+1];o.push([s-f,-(u-n)])}const r=e.map((l,n)=>{const f=o[n-1]||[0,0],u=o[n]||[0,0],s=[f[0]+u[0],f[1]+u[1]],x=Math.hypot(s[0],s[1])||1;return[s[0]/x,s[1]/x]});let a=`vec2 wPN( float y ) {
	vec2 n = ${D(r[r.length-1])};
`,t=!0;for(let l=0;l<e.length-1;l++){const n=e[l][1],f=e[l+1][1];if(n-f<1e-6)continue;const u=`( y - ${w(f)} ) / ${w(n-f)}`;a+=`	${t?"":"else "}if ( y >= ${w(f)} ) n = mix( ${D(r[l+1])}, ${D(r[l])}, ${t?`min( ${u}, 1.0 )`:u} );
`,t=!1}return a+`	return normalize( n );
}
`}const S={N:16,lmin:.03,lmax:.14,pw:1,seed:4242,eps:.06,cmax:1.6,cn:16};function B(){const{N:e,lmin:o,lmax:r,pw:a,seed:t}=S;let l=t;const n=()=>(l=(l*1103515245+12345)%2147483648)/2147483648,f=[],u=[],s=[],x=[];for(let i=0;i<e;i++){const c=(i+.15+.7*n())/e*Math.PI;f.push([Math.cos(c),Math.sin(c)]);const d=o*Math.pow(r/o,(i*.618034+n()*.3)%1);u.push(2*Math.PI/d),s.push(Math.pow(d/.06,a)),x.push(n()*2*Math.PI)}const b=Math.sqrt(s.reduce((i,c)=>i+c*c,0)/e);for(let i=0;i<e;i++)s[i]*=3/Math.sqrt(e)/b;const R=(i,c)=>{let d=0,p=0,v=0;for(let g=0;g<e;g++){const[W,N]=f[g],T=s[g]*Math.sin(u[g]*(i*W+c*N)+x[g]);d-=T*W*W,p-=T*W*N,v-=T*N*N}return[d,p,v]};let z=7;const P=()=>(z=z*16807%2147483647)/2147483647,y=Array.from({length:2500},()=>R(P()*4,P()*4)),_=[];for(let i=0;i<=S.cn;i++){const c=i/S.cn*S.cmax;let d=0;for(const[p,v,g]of y){const W=(1+c*p)*(1+c*g)-c*c*v*v;d+=1/Math.sqrt(W*W+S.eps**2)}_.push(d/y.length)}const A=_.length;return{glsl:`const vec2 W_CD[ ${e} ] = vec2[ ${e} ]( ${f.map(D).join(", ")} );
const float W_CK[ ${e} ] = float[ ${e} ]( ${u.map(w).join(", ")} );
const float W_CA[ ${e} ] = float[ ${e} ]( ${s.map(w).join(", ")} );
const float W_CP[ ${e} ] = float[ ${e} ]( ${x.map(w).join(", ")} );
const float W_CM[ ${A} ] = float[ ${A} ]( ${_.map(w).join(", ")} );
// the field's Hessian (xx, xz, zz)
vec3 wCausticH( vec2 p ) {
	vec3 H = vec3( 0.0 );
	for ( int j = 0; j < ${e}; j ++ ) {
		vec2 d = W_CD[ j ];
		H -= W_CA[ j ] * sin( W_CK[ j ] * dot( p, d ) + W_CP[ j ] ) * vec3( d.x * d.x, d.x * d.y, d.y * d.y );
	}
	return H;
}
// the web's mean brightness at strength c
float wCausMean( float c ) {
	float x = clamp( c * ${w(S.cn/S.cmax)}, 0.0, ${w(S.cn-.001)} );
	int i = int( x );
	return mix( W_CM[ i ], W_CM[ i + 1 ], fract( x ) );
}`,fit:[S.eps,0,0]}}function O(e,o,r){const a=e.indexOf(`float andonCode = floor( ${o}.decay`);if(a<0)return null;const t=e.lastIndexOf("{",a);let l=0,n=-1;for(let u=t;u<e.length;u++){const s=e[u];if(s==="{")l++;else if(s==="}"&&--l===0){n=u;break}}if(t<0||n<0)return null;const f=e.slice(t,n+1);return!/get(Point|Spot)LightInfo\(/.test(f)||!f.includes("andonMask")?null:f.replace(new RegExp(`\\b${o}\\b`,"g"),r).replace(/\bgeometryPosition\b/g,"Pv").replace(/\bgeometryNormal\b/g,"Nv").replace(/\bdirectLight\b/g,"wdl").replace(/\bandonBounceV\b/g,"wSink")}const $=(e,o)=>`{
	float wcode = floor( ${e}.decay / ${w(L)} + 0.001 );
	float wprof = ${e}.decay - wcode * ${w(L)};
	${e}.decay = 2.0;
	${o}( ${e}, Pv, wdl );
	float wm = andonMask( wcode );
	if ( wprof > 3.5 ) {
		float wcs = dot( normalize( Pv - ${e}.position ), - andonUpV ), wpp;
		if ( wprof < 4.5 ) wpp = max( mix( 0.3, 1.0, smoothstep( 0.3, 0.72, wcs ) ), 0.85 * smoothstep( 0.4, 0.8, - wcs ) );
		else if ( wprof < 5.5 ) wpp = mix( 0.2, 1.0, smoothstep( 0.5, 0.82, wcs ) );
		else wpp = mix( 0.1, 1.0, smoothstep( 0.32, 0.7, wcs ) );
		wm *= wpp;
	}
	wdl.color *= wm;
	wdl.color *= 1.0 / ( 1.0 + 0.07 * dot( wdl.color, vec3( 0.2126, 0.7152, 0.0722 ) ) );
	wdl.visible = wdl.visible && wm > 0.002;
}`,k=(e,o)=>`
vec3 ${e}( vec3 Pl, vec3 Nl ) {
	vec3 Pw = wWorldPos( Pl ), Nw = wToWorld( Nl );
	vec3 Pv = ( viewMatrix * vec4( Pw, 1.0 ) ).xyz;
	vec3 Nv = normalize( ( viewMatrix * vec4( Nw, 0.0 ) ).xyz );
	vec3 E = vec3( 0.0 ), wSink = vec3( 0.0 ), wLd = vec3( 0.0 );
	IncidentLight wdl;
#if NUM_POINT_LIGHTS > 0
	PointLight wpl;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		wpl = pointLights[ i ];
		wdl.visible = false;
		if ( andonMask( floor( wpl.decay / ${w(L)} + 0.001 ) ) > 0.002 ) ___POINT___
		if ( wdl.visible ) {
			float wndl = dot( Nv, wdl.direction );
			if ( wndl > 0.0 ) {
				vec3 wc = wdl.color * wndl;
				${o?`#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
				{
					PointLightShadow wps = pointLightShadows[ i ];
					vec4 wsc = pointShadowMatrix[ i ] * vec4( Pw + Nw * wps.shadowNormalBias, 1.0 );
					wc *= getPointShadow( pointShadowMap[ i ], wps.shadowMapSize, wps.shadowIntensity, wps.shadowBias, wps.shadowRadius, wsc, wps.shadowCameraNear, wps.shadowCameraFar );
				}
				#endif
				wLd += wdl.direction * dot( wc, vec3( 0.2126, 0.7152, 0.0722 ) );`:""}
				E += wc;
			}
		}
	}
	#pragma unroll_loop_end
#endif
#if NUM_SPOT_LIGHTS > 0
	SpotLight wsl;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		wsl = spotLights[ i ];
		wdl.visible = false;
		if ( andonMask( floor( wsl.decay / ${w(L)} + 0.001 ) ) > 0.002 ) ___SPOT___
		if ( wdl.visible ) {
			float wndl = dot( Nv, wdl.direction );
			if ( wndl > 0.0 ) {
				vec3 wc = wdl.color * wndl;
				${o?"wLd += wdl.direction * dot( wc, vec3( 0.2126, 0.7152, 0.0722 ) );":""}
				E += wc;
			}
		}
	}
	#pragma unroll_loop_end
#endif
#if NUM_DIR_LIGHTS > 0
	DirectionalLight wdir;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		wdir = directionalLights[ i ];
		{
			vec3 wc = wdir.color * mix( 1.0, uAndonSunIn, andonInRoomW );
			float wndl = dot( Nv, wdir.direction );
			if ( wndl > 0.0 && dot( wc, vec3( 1.0 ) ) > 1e-5 ) {
				wc *= wndl;
				${o?`#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
				{
					DirectionalLightShadow wds = directionalLightShadows[ i ];
					vec4 wsc = directionalShadowMatrix[ i ] * vec4( Pw + Nw * wds.shadowNormalBias, 1.0 );
					wc *= getShadow( directionalShadowMap[ i ], wds.shadowMapSize, wds.shadowIntensity, wds.shadowBias, wds.shadowRadius, wsc );
				}
				#endif
				wLd += wdir.direction * dot( wc, vec3( 0.2126, 0.7152, 0.0722 ) );`:""}
				E += wc;
			}
		}
	}
	#pragma unroll_loop_end
#endif
	${o?`wCausA = 1.0;
	float wl = length( wLd );
	if ( wl > 1e-7 ) { E *= wLightIn( Pl, wToLocal( ( vec4( wLd / wl, 0.0 ) * viewMatrix ).xyz ) ); wCausA = wLastCaus; }`:""}
	return E;
}`,G=(e,o,r,a,t)=>`
vec3 ${e}( vec3 Pl, vec3 Nl, vec3 alb ) {
	vec3 Pw = wWorldPos( Pl ), Nw = wToWorld( Nl );
	vec3 Nv = normalize( ( viewMatrix * vec4( Nw, 0.0 ) ).xyz );
	if ( Pl.y < W_YF + 0.004 ) {
		// the drain cap: a polished ring with a fine seam round it, a grate of seven holes inside
		vec2 dq = Pl.xz - vec2( - vWDim.x + ${w(r)}, ${w(a)} );
		float dr = length( dq );
		if ( dr < ${w(t+.003)} ) {
			float aa = max( fwidth( dr ), 1e-4 );
			float cap = 1.0 - smoothstep( ${w(t)} - aa, ${w(t)} + aa, dr );
			float seam = smoothstep( ${w(t)} - aa, ${w(t)}, dr ) * ( 1.0 - smoothstep( ${w(t+.0015)}, ${w(t+.0015)} + aa, dr ) );
			float ring = smoothstep( ${w(t-.0055)} - aa, ${w(t-.0055)} + aa, dr );
			vec3 metal = mix( vec3( 0.38, 0.39, 0.4 ), vec3( 0.78, 0.79, 0.8 ), ring );
			// holes: one in the middle, six round it
			float ang = atan( dq.y, dq.x ), sect = 1.0471976;
			float am = ( floor( ang / sect ) + 0.5 ) * sect;
			float hd = min( dr, length( dq - 0.0105 * vec2( cos( am ), sin( am ) ) ) );
			metal *= mix( 0.12, 1.0, smoothstep( 0.0024 - aa, 0.0024 + aa, hd ) );
			alb = mix( alb, metal, cap );
			alb *= 1.0 - 0.6 * seam;
		}
	}
	float ao = wAO( Pw, Nw, Pl );
	${o?"wCausK = smoothstep( 0.4, 0.85, Nl.y ); // the web on the floor, not stretched up the walls":""}
	vec3 direct = ${o?"wDirectW":"wDirectD"}( Pl, Nl ) * mix( 1.0, ao, 0.45 );
	vec3 irr = getAmbientLightIrradiance( ambientLightColor );
#if NUM_HEMI_LIGHTS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
		irr += getHemisphereLightIrradiance( hemisphereLights[ i ], Nv );
	}
	#pragma unroll_loop_end
#endif
	irr += andonBounceV * andonTintV + andonFillV + andonFocusFillV;
	vec3 amb = irr * RECIPROCAL_PI;
#ifdef USE_ENVMAP
	// (the kit's environment is a bright studio overhead; under water a share of it)
	${o?`// (under water the overhead light arrives through the room: it takes the colour of the room's
	// own light, here the direct light's chroma, rather than the neutral studio's)
	vec3 wEnvI = textureCubeUV( envMap, envMapRotation * Nw, 1.0 ).rgb * uWEnv.x * andonEnvK * uWAmb.w;
	float wDl = dot( direct, vec3( 0.2126, 0.7152, 0.0722 ) );
	vec3 wCh = clamp( direct / max( wDl, 1e-5 ), 0.0, 2.5 );
	amb += mix( wEnvI, wCh * dot( wEnvI, vec3( 0.2126, 0.7152, 0.0722 ) ), uWTint.w * smoothstep( 0.0, 0.02, wDl ) );`:"amb += textureCubeUV( envMap, envMapRotation * Nw, 1.0 ).rgb * uWEnv.x * andonEnvK;"}
#endif
	amb *= ao;
	${o?`// Under water the room's ambient light arrives only through the surface (the Snell window),
	// but a white basin is an integrating cavity: light that gets in bounces round the glaze, so
	// the loss is small. A little more at the bottom, and absorbed on the way down. The room light
	// in the water is focused by the same swell: it carries a share of the lights' web.
	float up = clamp( Nl.y, 0.0, 1.0 );
	float depthK = clamp( ( wYW - Pl.y ) / max( wYW - W_YF, 0.05 ), 0.0, 1.0 );
	amb *= mix( uWAmb.x, uWAmb.y, up * up ) * mix( 1.0, uWAmb.z, depthK ) * exp( - uWSigma * ( 1.25 * max( wYW - Pl.y, 0.0 ) ) );
#ifndef ANDON_WATER_LOW
	amb *= mix( 1.0, wCausA, uWCaus.w );
#endif
#ifdef ANDON_WATER_DEBUG
	if ( uWGain.w > 2.5 ) return alb * ( uWGain.w < 3.5 ? direct * RECIPROCAL_PI : amb );
#endif`:""}
	return alb * ( direct * RECIPROCAL_PI + amb );
}`,j=`
attribute vec3 aWLocal;
attribute vec4 aWAxes;
attribute vec4 aWDim;
varying vec3 vWLocal;
varying vec4 vWAxes;
varying vec4 vWDim;`,K=({inner:e,cseg:o,drainX:r,drainZ:a=0,drainR:t,wallGap:l,pointBlock:n,spotBlock:f,caustic:u})=>`
#ifdef ANDON_WATER
varying vec3 vWLocal;
varying vec4 vWAxes;   // the tub's local x and z axes in world xz
varying vec4 vWDim;    // a, b (half extents), R (corner radius), water level
uniform vec4 uWRip;    // ripple: world x, z, age (s), amplitude (m)
uniform vec4 uWGain;   // swell slope, caustic strength, caustic contrast, debug view (with ANDON_WATER_DEBUG defined: 1 dry basin, 2 caustic, 3 direct, 4 ambient)
uniform vec4 uWEnv;    // porcelain env strength, water env strength, env roughness, meniscus gain
uniform vec3 uWSigma;  // absorption per metre (r, g, b)
uniform vec3 uWAlbedo; // the porcelain's colour
uniform vec3 uWWall;   // the walls' plaster colour
uniform vec4 uWAmb;    // under-water ambient: walls, floor, extra loss at the bottom, environment share
uniform vec4 uWCaus;   // caustic softness (eps), (unused), (unused), share on the ambient
uniform vec4 uWRefl;   // mirror gain over Schlick, fine ripple slope, chrome env strength, window glass strength
uniform vec3 uWSky;    // the sky at the horizon (what a window shows from inside)
uniform vec4 uWTint;   // (unused rgb), share of the room's light colour on the under-water ambient
#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
#endif
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
#endif
const float W_IOR = ${w(M)};
const float W_YF = ${w(e[e.length-1][1])};   // basin floor
const float W_YTOP = ${w(e[1][1])};                 // top of the inner wall, under the rolled rim
const float W_SEG = ${w(Math.PI/2/o)};           // the shell's corner facet angle
const float W_BAND = ${w(C)};
const float W_WALLG = ${w(l)};                    // the room wall behind the tub: local z = -( b + W_WALLG )
vec2 wC; float wRad; float wYW; vec2 wAx; vec2 wAz; vec2 wRipC;
bool wSurf = true;
float wLastCaus = 1.0, wCausA = 1.0; // the web where the lights cross the surface
float wCausK = 1.0; // the web's strength at this point: on the floor, not the walls (no wall streaks)
float wCausFar = 1.0; // and only where its lines are resolved (seen from the room view, it would read as suds)
vec3 wNl = vec3( 0.0, 1.0, 0.0 );

${q(e)}
${V(e)}
${u}
vec3 wToLocal( vec3 d ) { return vec3( dot( d.xz, wAx ), d.y, dot( d.xz, wAz ) ); }
vec3 wToWorld( vec3 l ) { vec2 xz = l.x * wAx + l.z * wAz; return vec3( xz.x, l.y, xz.y ); }
vec3 wWorldPos( vec3 l ) { return vAndonWorld + wToWorld( l - vWLocal ); }

void wInit() {
	wAx = vWAxes.xy; wAz = vWAxes.zw;
	wRad = vWDim.z; wC = vWDim.xy - vec2( wRad ); wYW = vWDim.w;
	vec2 o = vAndonWorld.xz - ( vWLocal.x * wAx + vWLocal.z * wAz ); // the tub centre in world xz
	vec2 d = uWRip.xy - o;
	wRipC = vec2( dot( d, wAx ), dot( d, wAz ) );
}

// The inner basin as a signed distance (< 0 inside): a rounded rectangle whose corner radius
// follows the profile with height. Convex, so a ray from inside crosses it exactly once.
float wSD( vec3 p ) {
	vec2 q = abs( p.xz ) - wC;
	return length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 ) - wR( p.y );
}
// outward wall direction in xz
vec2 wOut( vec2 p ) {
	vec2 q = abs( p ) - wC;
	vec2 g = ( q.x > 0.0 && q.y > 0.0 ) ? normalize( q ) : ( q.x > q.y ? vec2( 1.0, 0.0 ) : vec2( 0.0, 1.0 ) );
	return g * vec2( p.x < 0.0 ? - 1.0 : 1.0, p.y < 0.0 ? - 1.0 : 1.0 );
}
// the wall's inward shading normal (smooth, like the mesh's)
vec3 wWallN( vec3 p ) {
	vec2 g = wOut( p.xz ), n = wPN( p.y );
	return normalize( vec3( n.x * g.x, n.y, n.x * g.y ) );
}
// distance (> 0 inside) to the shell's own faceted outline at the waterline, so the meniscus
// follows the mesh exactly round the corners
float wPolyD( vec2 p, float r ) {
	vec2 q = abs( p ) - wC;
	if ( q.x > 0.0 && q.y > 0.0 ) {
		float th = atan( q.y, q.x );
		float tm = ( floor( th / W_SEG ) + 0.5 ) * W_SEG;
		return r * cos( 0.5 * W_SEG ) - length( q ) * cos( th - tm );
	}
	return r - max( q.x, q.y );
}

// The still surface: a few broad, slow swells (unit slope each; uWGain.x scales them).
void wRingG( vec2 p, vec2 c, float k, float ph, inout vec2 g ) {
	vec2 d = p - c; float r = max( length( d ), 1e-3 );
	g += cos( k * r + ph ) * d / r;
}
void wPlaneG( vec2 p, vec2 dir, float k, float ph, inout vec2 g ) {
	g += cos( k * dot( p, dir ) + ph ) * dir;
}
vec2 wStillG( vec2 p ) {
	vec2 g = vec2( 0.0 );
	wPlaneG( p, vec2( 0.829, 0.559 ), 21.0, 0.9, g );
	wPlaneG( p, vec2( - 0.381, 0.925 ), 14.5, 2.6, g );
	wPlaneG( p, vec2( 0.966, - 0.259 ), 10.5, 4.4, g );
	wRingG( p, vec2( 0.9, 1.7 ), 31.0, 1.3, g );
	wRingG( p, vec2( - 2.1, - 1.3 ), 25.0, 5.1, g );
	return g * 0.45;
}
// The tap ripple: a ring wave packet running outward, spreading and fading.
void wRipple( vec2 p, inout vec2 g, inout vec3 H ) {
	if ( uWRip.w <= 0.0 ) return;
	float t = uWRip.z;
	vec2 d = p - wRipC; float r = max( length( d ), 0.004 ); vec2 n = d / r;
	float s = r - ( 0.015 + 0.24 * t );
	float sig = 0.022 + 0.035 * t;
	float A = uWRip.w * exp( - s * s / ( sig * sig ) ) * exp( - t / 0.85 ) * inversesqrt( 1.0 + r / 0.03 );
	float k = 6.2831853 / ( 0.022 + 0.012 * t );
	float x = k * s;
	float f1 = A * ( k * cos( x ) - 2.0 * s / ( sig * sig ) * sin( x ) );
	float f2 = - A * k * k * sin( x ), tt = f1 / r;
	g += f1 * n;
	H += vec3( f2 * n.x * n.x + tt * n.y * n.y, ( f2 - tt ) * n.x * n.y, f2 * n.y * n.y + tt * n.x * n.x );
}

// Short, slow undulations (2-6 cm): the gentle surface detail that makes the mirror image waver.
vec2 wFineG( vec2 p ) {
	vec2 g = vec2( 0.0 );
	wPlaneG( p, vec2( 0.276, 0.961 ), 118.0, 0.4, g );
	wPlaneG( p, vec2( - 0.743, 0.669 ), 151.0, 2.2, g );
	wPlaneG( p, vec2( 0.906, - 0.423 ), 193.0, 4.1, g );
	wPlaneG( p, vec2( - 0.122, - 0.993 ), 236.0, 5.6, g );
	wRingG( p, vec2( - 1.3, 2.2 ), 167.0, 0.7, g );
	wRingG( p, vec2( 2.4, - 0.9 ), 137.0, 3.3, g );
	return g * 0.4;
}

// The wall taps in the mirror (furniture.js bathtub(): spout and two cross handles at sy = 0.7 on
// the wall, tub-local z = wall - zc): chrome capsules and escutcheon discs, analytic.
float wCap( vec3 ro, vec3 rd, vec3 pa, vec3 pb, float r ) {
	vec3 ba = pb - pa, oa = ro - pa;
	float baba = dot( ba, ba ), bard = dot( ba, rd ), baoa = dot( ba, oa ), rdoa = dot( rd, oa ), oaoa = dot( oa, oa );
	float a = baba - bard * bard, b = baba * rdoa - baoa * bard, c = baba * oaoa - baoa * baoa - r * r * baba;
	float h = b * b - a * c;
	if ( h < 0.0 ) return - 1.0;
	float t = ( - b - sqrt( h ) ) / a, y = baoa + t * bard;
	if ( y > 0.0 && y < baba ) return t;
	vec3 oc = y <= 0.0 ? oa : ro - pb;
	b = dot( rd, oc ); c = dot( oc, oc ) - r * r; h = b * b - c;
	return h > 0.0 ? - b - sqrt( h ) : - 1.0;
}
vec3 wCapN( vec3 p, vec3 pa, vec3 pb ) {
	vec3 ba = pb - pa, pa2 = p - pa;
	return normalize( pa2 - clamp( dot( pa2, ba ) / dot( ba, ba ), 0.0, 1.0 ) * ba );
}
void wCapT( vec3 ro, vec3 rd, vec3 pa, vec3 pb, float r, inout float tb, inout vec3 nb ) {
	float t = wCap( ro, rd, pa, pb, r );
	if ( t > 0.0 && t < tb ) { tb = t; nb = wCapN( ro + rd * t, pa, pb ); }
}
void wDiscT( vec3 ro, vec3 rd, vec3 c, float r, inout float tb, inout vec3 nb ) {
	if ( rd.z > - 1e-4 ) return;
	float t = ( c.z - ro.z ) / rd.z;
	vec3 h = ro + rd * t;
	if ( t > 0.0 && t < tb && length( h.xy - c.xy ) < r ) { tb = t; nb = vec3( 0.0, 0.0, 1.0 ); }
}
float wTaps( vec3 ro, vec3 rd, out vec3 nb ) {
	float tb = 1e3; nb = vec3( 0.0, 0.0, 1.0 );
	float zw = - vWDim.y - W_WALLG;               // the wall face, tub-local
	// bounding box first: x \xB10.2, y 0.63..0.735, z wall..wall+0.2
	vec3 bmin = vec3( - 0.2, 0.63, zw - 0.01 ), bmax = vec3( 0.2, 0.735, zw + 0.205 );
	vec3 sg = vec3( rd.x < 0.0 ? - 1.0 : 1.0, rd.y < 0.0 ? - 1.0 : 1.0, rd.z < 0.0 ? - 1.0 : 1.0 );
	vec3 ird = sg / max( abs( rd ), vec3( 1e-6 ) ), t0 = ( bmin - ro ) * ird, t1 = ( bmax - ro ) * ird;
	vec3 tn = min( t0, t1 ), tf = max( t0, t1 );
	if ( max( max( tn.x, tn.y ), tn.z ) > min( min( tf.x, tf.y ), tf.z ) ) return - 1.0;
	const float SY = 0.7;
	wDiscT( ro, rd, vec3( 0.0, SY, zw + 0.007 ), 0.03, tb, nb );
	wCapT( ro, rd, vec3( 0.0, SY, zw ), vec3( 0.0, SY, zw + 0.17 ), 0.014, tb, nb );
	wCapT( ro, rd, vec3( 0.0, SY, zw + 0.17 ), vec3( 0.0, SY - 0.04, zw + 0.19 ), 0.012, tb, nb );
	for ( int k = 0; k < 2; k ++ ) {
		float x = k == 0 ? - 0.15 : 0.15;
		wDiscT( ro, rd, vec3( x, SY, zw + 0.005 ), 0.024, tb, nb );
		wCapT( ro, rd, vec3( x, SY, zw ), vec3( x, SY, zw + 0.05 ), 0.008, tb, nb );
		wCapT( ro, rd, vec3( x - 0.03, SY, zw + 0.05 ), vec3( x + 0.03, SY, zw + 0.05 ), 0.006, tb, nb );
	}
	return tb < 1e3 ? tb : - 1.0;
}

vec3 wEnvAt( vec3 Rl, float rough ) {
#ifdef USE_ENVMAP
	return textureCubeUV( envMap, envMapRotation * wToWorld( Rl ), rough ).rgb;
#else
	return vec3( 0.25 );
#endif
}

// Is a point on the room's wall (world) inside one of this room's windows? Soft-edged.
float wInWindow( vec3 Hw ) {
	if ( andonRoomIdx < 0 ) return 0.0;
	vec2 wr = uAndonRoomWin[ andonRoomIdx ];
	float m = 0.0;
	for ( int ii = 0; ii < 4; ii ++ ) {
		if ( float( ii ) >= wr.y ) break;
		int i = int( wr.x ) + ii;
		vec4 w = uAndonWin[ i ], wy = uAndonWinY[ i ];
		if ( abs( ( w.x < 0.5 ? Hw.z : Hw.x ) - w.y ) > 0.2 ) continue;
		float a = w.x < 0.5 ? Hw.x : Hw.z;
		float e = smoothstep( w.z + 0.04, w.z + 0.06, a ) * ( 1.0 - smoothstep( w.w - 0.06, w.w - 0.04, a ) );
		e *= smoothstep( wy.x + 0.03, wy.x + 0.05, Hw.y ) * ( 1.0 - smoothstep( wy.y - 0.05, wy.y - 0.03, Hw.y ) );
		m = max( m, e );
	}
	return m;
}

float wFresnel( float c ) { float m = 1.0 - clamp( c, 0.0, 1.0 ); float m2 = m * m; return 0.02 + 0.98 * m2 * m2 * m; }

// Caustic: light through the surface at S (local xz) lands spread or focused after a path of
// length L in the water; its intensity is the inverse Jacobian of that map. Soft, low-contrast.
float wCaustic( vec2 S, float L ) {
	float c = L * ( 1.0 - 1.0 / W_IOR ), cs = c * uWGain.y;
	vec3 H = wCausticH( S ) * cs;
	vec2 gr = vec2( 0.0 ); vec3 Hr = vec3( 0.0 ); wRipple( S, gr, Hr );
	Hr *= c;
	H += Hr;
	float J = ( 1.0 + H.x ) * ( 1.0 + H.z ) - H.y * H.y;
	float I = inversesqrt( J * J + uWCaus.x * uWCaus.x ) / wCausMean( cs );
	// a tap's ring focuses the light at full strength where it passes
	float con = mix( uWGain.z * wCausFar, 0.85, clamp( 2.5 * length( Hr ), 0.0, 1.0 ) );
	return max( mix( 1.0, I, con * wCausK ), 0.0 );
}

// Light reaching a point under water (local), arriving from local direction Ll (in the air):
// Fresnel in, Beer\u2013Lambert along its path, and the caustic web where it crossed the surface.
vec3 wLightIn( vec3 Pl, vec3 Ll ) {
	float depth = max( wYW - Pl.y, 0.0 );
	vec2 hz = Ll.xz / W_IOR;
	float uy = sqrt( max( 1.0 - dot( hz, hz ), 0.04 ) );
	float L = depth / uy;
	vec3 tr = vec3( 1.0 - wFresnel( Ll.y ) ) * exp( - uWSigma * L );
#ifndef ANDON_WATER_LOW
	wLastCaus = wCaustic( Pl.xz + hz * L, L );
	tr *= wLastCaus;
#endif
	return tr;
}

${k("wDirectW",!0).replace("___POINT___",()=>n).replace("___SPOT___",()=>f)}
${k("wDirectD",!1).replace("___POINT___",()=>n).replace("___SPOT___",()=>f)}
// Ambient occlusion at a basin point: the kit's analytic terms (bottoms of vertical faces,
// undersides, room corners) and, standing in for the refinement's SSAO, the basin's own
// enclosure (deeper is darker) and the crease where floor meets wall.
float wAO( vec3 Pw, vec3 Nw, vec3 Pl ) {
	float vert = 1.0 - clamp( Nw.y, 0.0, 1.0 );
	float ao = mix( 1.0, mix( 0.45, 1.0, smoothstep( 0.0, 0.42, Pw.y ) ), vert );
	ao *= mix( 1.0, 0.55, clamp( - Nw.y, 0.0, 1.0 ) );
	if ( andonRoomIdx >= 0 ) {
		vec4 rc = uAndonRooms[ andonRoomIdx ];
		float dx = min( Pw.x - rc.x, rc.z - Pw.x ), dz = min( Pw.z - rc.y, rc.w - Pw.z );
		ao *= mix( 0.6, 1.0, max( smoothstep( 0.07, 0.65, dx ), smoothstep( 0.07, 0.65, dz ) ) );
	}
	float crease = smoothstep( 0.0, 0.12, Pl.y - W_YF + max( - wSD( vec3( Pl.x, W_YF, Pl.z ) ), 0.0 ) );
	float ss = mix( 0.8, 1.0, crease ) * mix( 0.9, 1.0, smoothstep( W_YF, W_YTOP, Pl.y ) );
	return mix( ao, 1.0, 0.45 * uAndonSSAOK ) * mix( 1.0, ss, uAndonSSAOK );
}

// Radiance of a basin (or wall) point, diffuse. Under water the glaze's gloss all but vanishes
// (glaze against water reflects ~0.4%). The drain cap on the floor is chrome. Two variants, each
// used once (shader size): wet (refraction: through the surface, shadows, caustics) and dry
// (seen in the mirror of the surface: no shadow lookups, a few percent of the pixel).
${G("wLitW",!0,r,a,t)}
${G("wLitD",!1,r,a,t)}

// A reflected ray that clears the rim: the room's own walls (plaster, up to the cut-away height,
// not where the focus cutaway has dropped them). Returns false for the environment above them.
bool wRoomHit( vec3 Pl, vec3 Rl, out vec3 Hl, out vec3 Nl, out float envMix, out float tw, out float win ) {
	Hl = Pl; Nl = vec3( 0.0, 1.0, 0.0 ); envMix = 1.0; tw = 1e3; win = 0.0;
	if ( andonRoomIdx < 0 ) return false;
	vec3 Pw = wWorldPos( Pl ), Rw = wToWorld( Rl );
	vec4 rc = uAndonRooms[ andonRoomIdx ] + vec4( 0.06, 0.06, - 0.06, - 0.06 ); // inner wall faces
	float tx = ( ( Rw.x > 0.0 ? rc.z : rc.x ) - Pw.x ) / ( abs( Rw.x ) > 1e-4 ? Rw.x : 1e-4 );
	float tz = ( ( Rw.z > 0.0 ? rc.w : rc.y ) - Pw.z ) / ( abs( Rw.z ) > 1e-4 ? Rw.z : 1e-4 );
	float t = min( tx, tz );
	vec3 Hw = Pw + Rw * t;
	if ( t <= 0.0 || Hw.y > 1.1 ) return false;
	if ( uAndonDropOn > 0.5 && Hw.y > uAndonDropY && andonDropZone( Hw.xz, 0.1 ) ) return false;
	vec3 Nw = tx < tz ? vec3( Rw.x > 0.0 ? - 1.0 : 1.0, 0.0, 0.0 ) : vec3( 0.0, 0.0, Rw.z > 0.0 ? - 1.0 : 1.0 );
	Hl = vWLocal + wToLocal( Hw - vAndonWorld ); Nl = wToLocal( Nw );
	envMix = smoothstep( 1.04, 1.1, Hw.y );
	tw = t; win = wInWindow( Hw );
	return true;
}

// Down from the surface along T: the basin floor, or else the wall (bisection on the convex SDF).
float wDown( vec3 P, vec3 T, out bool onFloor ) {
	float tF = ( P.y - W_YF ) / max( - T.y, 1e-3 );
	onFloor = wSD( P + T * tF ) <= 0.0;
	if ( onFloor ) return tF;
	float lo = 0.0, hi = tF;
	for ( int k = 0; k < 10; k ++ ) { float mid = 0.5 * ( lo + hi ); if ( wSD( P + T * mid ) > 0.0 ) hi = mid; else lo = mid; }
	return 0.5 * ( lo + hi );
}
// Up from the surface along R: the wall above the waterline, unless the ray clears the rim.
bool wUp( vec3 P, vec3 R, out float t ) {
	t = 0.0;
	if ( R.y <= 1e-4 ) return false;
	float hi = min( ( W_YTOP - P.y ) / R.y, 2.5 );
	if ( wSD( P + R * hi ) <= 0.0 ) return false;
	float lo = 0.0;
	for ( int k = 0; k < 11; k ++ ) { float mid = 0.5 * ( lo + hi ); if ( wSD( P + R * mid ) > 0.0 ) hi = mid; else lo = mid; }
	t = 0.5 * ( lo + hi );
	return true;
}
#endif
`,J=`
#ifdef ANDON_WATER
	wInit();
	{
		// metres per pixel on the surface: the web softens to a faint trace once its lines would be
		// a pixel or two (seen foreshortened through the surface they would read as suds), then fades
		float wMpp = length( fwidth( vWLocal.xz ) );
		wCausFar = mix( 0.3, 1.0, 1.0 - smoothstep( 0.0012, 0.0026, wMpp ) ) * ( 1.0 - smoothstep( 0.004, 0.008, wMpp ) );
		vec3 wn0 = ( vec4( normalize( vNormal ), 0.0 ) * viewMatrix ).xyz; // geometric world normal
		wSurf = wn0.y > 0.5;
		if ( wSurf ) {
			vec2 wg = wStillG( vWLocal.xz ) * uWGain.x;
			// the fine undulations fade out where a wavelength would be only a few pixels
			wg += wFineG( vWLocal.xz ) * uWRefl.y * ( 1.0 - smoothstep( 0.0035, 0.007, length( fwidth( vWLocal.xz ) ) ) );
			vec3 whr = vec3( 0.0 ); wRipple( vWLocal.xz, wg, whr );
			// the swell dies into the meniscus (the water is pinned at the wall)
			wg *= smoothstep( 0.0, 0.02, wPolyD( vWLocal.xz, wR( wYW ) ) );
			wNl = normalize( vec3( - wg.x, 1.0, - wg.y ) );
			normal = normalize( ( viewMatrix * vec4( wToWorld( wNl ), 0.0 ) ).xyz );
		}
	}
#endif`,X=`
#ifdef ANDON_WATER
	if ( wSurf ) {
		vec3 wVl = wToLocal( ( vec4( geometryViewDir, 0.0 ) * viewMatrix ).xyz );
		vec3 wP = vWLocal;
		float wd = wPolyD( wP.xz, wR( wYW ) );
		vec2 wn = wOut( wP.xz );
		if ( wd < 0.0006 ) wP.xz -= wn * ( 0.0006 - wd ); // start inside the basin
		float wF = wFresnel( dot( wNl, wVl ) );
		// the mirror: Schlick, lifted a little (uWRefl.x) so the room in it reads against the bright glaze
		float wFr = min( 1.0, wF * uWRefl.x );
		vec3 wRl = reflect( - wVl, wNl );
		wRl.y = max( wRl.y, 0.01 );
		vec3 wRefl = wEnvAt( wRl, uWEnv.z ) * uWEnv.y * andonEnvK;
		// above the waterline: the basin wall, else the taps, the room's walls and its window, else the sky
		vec3 wRf = wRefl;
		{
			float wtR, wEnvMix = 0.0, wtW, wWin;
			vec3 wHr, wNr;
			if ( wUp( wP, wRl, wtR ) ) { wHr = wP + wRl * wtR; wRf = wLitD( wHr, wWallN( wHr ), uWAlbedo ); }
			else {
				if ( wRoomHit( wP, wRl, wHr, wNr, wEnvMix, wtW, wWin ) ) {
					wRf = mix( wLitD( wHr, wNr, uWWall ), wRefl, wEnvMix );
					// a window: the sky outside through the glass
					wRf = mix( wRf, uWSky * uWRefl.w + wRefl * 0.25, wWin );
				}
		#ifndef ANDON_WATER_LOW
				vec3 wNc;
				float wtT = wTaps( wP, wRl, wNc );
				if ( wtT > 0.0 && wtT < wtW ) {
					// chrome: the environment (where the room is lit) and a little of the room's light
					vec3 wRc = reflect( wRl, wNc );
					// (a rough lookup and a cap: the taps' mirror image never carries a glint)
					vec3 wHc = wP + wRl * wtT;
					wRf = min( wEnvAt( wRc, 0.55 ) * uWRefl.z * andonEnvK, vec3( 0.25 ) ) + wLitD( wHc, wNc, vec3( 0.07 ) );
				}
		#endif
			}
		}
		wRefl = wRf;
		vec3 wT = refract( - wVl, wNl, 1.0 / W_IOR );
	#ifdef ANDON_WATER_LOW
		// low quality: the refracted ray meets the floor plane only (no wall search); past the
		// floor's edge it is the wall, shaded as a darker floor. A flat tint, Fresnel, the highlight.
		float wtH = ( wP.y - W_YF ) / max( - wT.y, 0.3 );
		vec3 wHt = vec3( wP.x + wT.x * wtH, W_YF, wP.z + wT.z * wtH );
		float wEdge = smoothstep( - 0.02, 0.06, wSD( wHt ) );
		vec3 wCol = wLitW( wHt, vec3( 0.0, 1.0, 0.0 ), uWAlbedo ) * mix( 1.0, 0.72, wEdge ) * exp( - uWSigma * wtH ) * ( 1.0 - wF );
	#else
		bool wOnFloor;
	#ifdef ANDON_WATER_DEBUG
		if ( uWGain.w > 0.5 && uWGain.w < 1.5 ) wT = - wVl; // the basin with no water, to match the dry glaze
	#endif
		float wtH = wDown( wP, wT, wOnFloor );
		vec3 wHt = wP + wT * wtH;
		vec3 wCol = wLitW( wHt, wOnFloor ? vec3( 0.0, 1.0, 0.0 ) : wWallN( wHt ), uWAlbedo ) * exp( - uWSigma * wtH ) * ( 1.0 - wF );
	#ifdef ANDON_WATER_DEBUG
		if ( uWGain.w > 1.5 && uWGain.w < 2.5 ) { wCausK = 1.0; wCol = vec3( 0.25 * wCaustic( wHt.xz, wYW - wHt.y ) ); wF = 0.0; }
	#endif
	#endif
		wCol = wCol * ( 1.0 - wFr ) / max( 1.0 - wF, 0.02 ) + wFr * wRefl;
	#ifndef ANDON_WATER_LOW
		// Meniscus: where the water climbs the glaze it curves up to meet it, and the curved film
		// catches the lit wall just above it: a thin bright line all round.
		float wpx = max( fwidth( wd ), 1e-5 );
		float wvis = clamp( 0.0024 / wpx, 0.0, 1.0 ); // (fades once the line would be under a pixel)
		// the bright film right at the glaze, then a hair of shadow where the meniscus turns down
		float wm = 1.0 - smoothstep( 0.0012, 0.0022 + wpx, wd );
		float wmd = smoothstep( 0.0018, 0.0028 + wpx, wd ) * ( 1.0 - smoothstep( 0.0035, 0.0055 + wpx, wd ) );
		wCol *= 1.0 - 0.2 * wmd * wvis;
		wCol = mix( wCol, max( wCol, wRf ) * uWEnv.w, wm * 0.9 * wvis );
	#endif
		outgoingLight += wCol;
	} else {
		// the wet band on the wall above the waterline: darkens what is behind it
		outgoingLight = vec3( 0.0 );
		float wh = vWLocal.y - wYW;
		diffuseColor.a = ( 0.12 + 0.1 * ( 1.0 - smoothstep( 0.0, 0.003, wh ) ) ) * ( 1.0 - smoothstep( 0.002, W_BAND, wh ) );
	}
#endif`;function Q(e,o){if(e.bathWater)return e.bathWater;const r=e.porcelain,a=new m.MeshPhysicalMaterial({color:0,roughness:.055,metalness:0,ior:M,specularIntensity:1,transparent:!0});a.name="bathWater",a.envMap=r.envMap||null,a.envMapIntensity=0;const t={ripple:{value:new m.Vector4(0,0,0,0)},gains:{value:new m.Vector4(.003,9,.38,0)},env:{value:new m.Vector4(r.envMapIntensity||1,.45,.4,1.6)},sigma:{value:new m.Vector3(.36,.07,.04)},amb:{value:new m.Vector4(.82,.88,.9,.7)},refl:{value:new m.Vector4(6,.004,.5,.8)},sky:{value:new m.Color(.004,.0056,.011)},tint:{value:new m.Vector4(1,1,1,.4)}},l=B();return t.caus={value:new m.Vector4(...l.fit,.5)},a.defines={ANDON_WATER:"",...o.low?{ANDON_WATER_LOW:""}:{}},a.userData={water:!0,...t,rip:null,U:null},a.onBeforeCompile=(n,f)=>{r.onBeforeCompile(n,f),n.uniforms.uWRip=t.ripple,n.uniforms.uWGain=t.gains,n.uniforms.uWEnv=t.env,n.uniforms.uWSigma=t.sigma,n.uniforms.uWCaus=t.caus,n.uniforms.uWAmb=t.amb,n.uniforms.uWRefl=t.refl,n.uniforms.uWSky=t.sky,n.uniforms.uWTint=t.tint,n.uniforms.uWAlbedo={value:r.color},n.uniforms.uWWall={value:e.wall&&e.wall.color||new m.Color("#e9e3d9")};const u=O(n.fragmentShader,"pointLight","wpl")||$("wpl","getPointLightInfo"),s=O(n.fragmentShader,"spotLight","wsl")||$("wsl","getSpotLightInfo");n.vertexShader=n.vertexShader.replace("#include <common>","#include <common>"+j).replace("#include <begin_vertex>",`#include <begin_vertex>
	vWLocal = aWLocal; vWAxes = aWAxes; vWDim = aWDim;`),n.fragmentShader=n.fragmentShader.replace("#include <clipping_planes_pars_fragment>",`#include <clipping_planes_pars_fragment>
`+K({...o,pointBlock:u,spotBlock:s,caustic:l.glsl})).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
`+J).replace("vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;",`vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
`+X),(!n.fragmentShader.includes("wSurf = wn0.y")||!n.fragmentShader.includes("outgoingLight += wCol"))&&console.warn("[andon] water shader patch did not fully apply"),a.userData.U={isolate:n.uniforms.uAndonIsolate,drop:n.uniforms.uAndonDrop}},a.customProgramCacheKey=()=>"andon-water-3",e.bathWater=a,a}function Z(e,o,r,a){const t=[],l=[[e-r,o-r,0],[-(e-r),o-r,Math.PI/2],[-(e-r),-(o-r),Math.PI],[e-r,-(o-r),1.5*Math.PI]];for(const[n,f,u]of l)for(let s=0;s<=a;s++){const x=u+s/a*Math.PI/2;t.push([n,f,Math.cos(x),Math.sin(x)])}return t}function ee(e,o,r,a,t,l,n){const f=Z(e,o,r,l),u=f.length,s=[],x=[],b=[],R=Math.max(0,r+E(a,t)),z=(h,i,c,d,p,v)=>(s.push(h,i,c),x.push(d,p,v),s.length/3-1),P=z(0,t,0,0,1,0),y=[],_=[];for(const[h,i,c,d]of f)y.push(z(h+c*R,t,i+d*R,0,1,0)),_.push(z(h+c*(R+I),t,i+d*(R+I),0,1,0));for(let h=0;h<u;h++){const i=(h+1)%u;b.push(P,y[i],y[h]),b.push(y[h],y[i],_[i],y[h],_[i],_[h])}if(!n){const h=[t,t+C];for(const[,c]of a)c>t&&c<t+C&&h.push(c);h.sort((c,d)=>c-d);const i=h.map(c=>{const d=Math.max(0,r+E(a,c)-8e-4);return f.map(([p,v,g,W])=>z(p+g*d,c,v+W*d,-g,0,-W))});for(let c=0;c<i.length-1;c++)for(let d=0;d<u;d++){const p=(d+1)%u,v=i[c][d],g=i[c][p],W=i[c+1][p],N=i[c+1][d];b.push(v,g,W,v,W,N)}}for(let h=0;h<b.length;h+=3){const i=b[h],c=b[h+1],d=b[h+2],p=[s[c*3]-s[i*3],s[c*3+1]-s[i*3+1],s[c*3+2]-s[i*3+2]],v=[s[d*3]-s[i*3],s[d*3+1]-s[i*3+1],s[d*3+2]-s[i*3+2]],g=[p[1]*v[2]-p[2]*v[1],p[2]*v[0]-p[0]*v[2],p[0]*v[1]-p[1]*v[0]];g[0]*x[i*3]+g[1]*x[i*3+1]+g[2]*x[i*3+2]<0&&(b[h+1]=d,b[h+2]=c)}const A=new m.BufferGeometry;return A.setAttribute("position",new m.Float32BufferAttribute(s,3)),A.setAttribute("normal",new m.Float32BufferAttribute(x,3)),A.setAttribute("aWLocal",new m.Float32BufferAttribute(s.slice(),3)),A.setIndex(b),A}function ae(e,o,{a:r,bb:a,R:t,zc:l,inner:n,cseg:f=10,low:u=!1,level:s=U,drainX:x=.25,drainZ:b=0,drainR:R=.024}){const z=Q(o,{inner:n,cseg:f,low:u,drainX:x,drainZ:b,drainR:R,wallGap:l-a}),P=ee(r,a,t,n,s,f,u),y=e.m.clone().multiply(new m.Matrix4().makeTranslation(0,0,l)),_=new m.Vector3(1,0,0).transformDirection(y),A=new m.Vector3(0,0,1).transformDirection(y),h=P.attributes.position.count,i=new Float32Array(h*4),c=new Float32Array(h*4);for(let d=0;d<h;d++)i.set([_.x,_.z,A.x,A.z],d*4),c.set([r,a,t,s],d*4);P.setAttribute("aWAxes",new m.BufferAttribute(i,4)),P.setAttribute("aWDim",new m.BufferAttribute(c,4)),e.add(P,z,0,0,l),P.dispose()}function ne(e){const o=e.kit&&e.kit.mats.bathWater;if(!o||e.reduced&&e.reduced.matches)return!1;const r=e.raycaster.intersectObjects(e.world.children,!0);for(const a of r){const t=a.object.material;if(!(!t||Array.isArray(t))){if(t===o){if(!a.face||a.face.normal.y<.5)continue;const l=o.userData.U;if(l&&l.isolate.value>.5){const n=l.drop.value;if(a.point.x<n.x-.02||a.point.x>n.z+.02||a.point.z<n.y-.02||a.point.z>n.w+.02)return!1}return o.userData.rip={x:a.point.x,z:a.point.z,t0:performance.now()},e.requestRender(),!0}if(!(t.transparent||t.defines&&("ANDON_WALL"in t.defines||"ANDON_KEEP"in t.defines)))return!1}}return!1}function re(e,o){const r=e.kit&&e.kit.mats.bathWater;r&&F(e,r);const a=r&&r.userData.rip;if(!a)return!1;const t=(o-a.t0)/1e3,l=r.userData.ripple.value;return t>=H?(l.set(0,0,0,0),r.userData.rip=null,!1):(l.set(a.x,a.z,t,Y*(1-te(H-.6,H,t))),!0)}function ie(e){const o=e.kit&&e.kit.mats.bathWater;o&&(F(e,o),o.userData.rip=null,o.userData.ripple.value.set(0,0,0,0))}function F(e,o){const r=e.sky&&e.sky.uniforms&&e.sky.uniforms.uHorizon;r&&o.userData.sky.value!==r.value&&(o.userData.sky.value=r.value)}function te(e,o,r){const a=Math.max(0,Math.min(1,(r-e)/(o-e)));return a*a*(3-2*a)}export{U as WATER_LEVEL,ae as addBathWater,ie as waterSettle,re as waterStep,ne as waterTap};
