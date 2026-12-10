import*as d from"three";const H=16,ho=8,io=24,q=16,oo=24,no=3;if(d.ShaderChunk.tonemapping_pars_fragment.includes("andonAgxSat")||(d.ShaderChunk.tonemapping_pars_fragment=d.ShaderChunk.tonemapping_pars_fragment.replace("color = agxDefaultContrastApprox( color );",`color = agxDefaultContrastApprox( color );
	{ float andonAgxSat = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) ); color = max( vec3( 0.0 ), andonAgxSat + 1.1 * ( color - andonAgxSat ) ); }`)),!d.ShaderChunk.shadowmap_pars_fragment.includes("ANDON_SUN_DISC")){const n=d.ShaderChunk.shadowmap_pars_fragment,e="#elif defined( SHADOWMAP_TYPE_PCF_SOFT )",o=n.indexOf(e),m=n.indexOf("#elif defined( SHADOWMAP_TYPE_VSM )");if(o>0&&m>o){const t=Array.from({length:16},(i,r)=>{const p=Math.sqrt((r+.5)/16),v=r*2.399963;return[(p*Math.cos(v)).toFixed(4),(p*Math.sin(v)).toFixed(4)]}).map(([i,r])=>`vec2( ${i}, ${r} )`).join(", ");d.ShaderChunk.shadowmap_pars_fragment=n.slice(0,o)+e+`
			if ( shadowRadius > 1.0 ) { // ANDON_SUN_DISC
				const vec2 andonDisc[ 16 ] = vec2[ 16 ]( ${t} );
				vec2 ts = shadowRadius / shadowMapSize;
				shadow = 0.0;
				for ( int i = 0; i < 16; i ++ ) shadow += texture2DCompare( shadowMap, shadowCoord.xy + andonDisc[ i ] * ts, shadowCoord.z );
				shadow *= 1.0 / 16.0;
			} else {`+n.slice(o+e.length,m)+`			}
		`+n.slice(m)}}const vo=d.ShaderChunk.lights_fragment_begin,mo=(n,e,o="1.0")=>`{
			float andonCode = floor( ${e}.decay / ${ho}.0 + 0.001 );
			float andonProf = ${e}.decay - andonCode * ${ho}.0;
			${e}.decay = 2.0;
			float andonM = andonMask( andonCode );
			// perf r5: a light this fragment can't receive (another room, outside) skips everything
			// below (it was invisible and gave no bounce); uAndonMaskSkip 0 restores the old path (A/B)
			if ( andonM <= 0.002 && uAndonMaskSkip > 0.5 ) { directLight.visible = false; } else {
			${n}
			float andonMR = andonM; // the room mask alone: bounce carries the light's whole output
			if ( andonProf > 3.5 ) {
				float andonC = dot( normalize( geometryPosition - ${e}.position ), - andonUpV ); // 1 = straight down
				float andonP;
				// a lamp shade (light r5: a crisper pool below the shade, less through the fabric and up the
				// open top, so a lamp lights its table and chair and not the whole room)
				if ( andonProf < 4.5 ) andonP = max( mix( 0.08, 1.0, smoothstep( 0.35, 0.8, andonC ) ), 0.95 * smoothstep( 0.62, 0.9, - andonC ) ); // (Nov 27, dream target: a crisp scallop up the wall from the open top, less through the fabric)
				else if ( andonProf < 5.5 ) andonP = mix( 0.2, 1.0, smoothstep( 0.5, 0.82, andonC ) );
				else if ( andonProf < 6.5 ) andonP = mix( 0.1, 1.0, smoothstep( 0.32, 0.7, andonC ) );
				else if ( andonProf < 7.25 ) andonP = mix( 0.1, 1.0, smoothstep( 0.05, 0.55, - andonC ) ); // 7: a wash up the wall (behind a headboard)
				else andonP = max( mix( 0.04, 1.0, smoothstep( 0.5, 0.86, andonC ) ), 1.0 * smoothstep( 0.76, 0.94, - andonC ) ); // 7.5 (light r5): a floor reading lamp, a tight pool below (profile 5.5: the code stride is 8); (Nov 27, dream target) its open top throws a scallop up the wall
				andonM *= andonP;
				andonMR *= mix( 0.35, 1.0, andonP ); // (light r5) its bounce comes mostly from where its pool lands
			}
			directLight.color *= andonM;
			// a soft knee on each light's irradiance: walls right next to a lamp never clip
			directLight.color *= 1.0 / ( 1.0 + 0.035 * dot( directLight.color, vec3( 0.2126, 0.7152, 0.0722 ) ) ); // (light r5: softer knee, pools keep their falloff)
			directLight.visible = directLight.visible && andonM > 0.002; // skips the shadow lookup outside the room
			if ( andonMR > 0.002 && andonCode > 0.5 ) {
				vec3 andonLV = ${e}.position - geometryPosition;
				andonBounceV += ${e}.color * ( ${o} * uAndonBounceK * andonMR / ( 1.4 * dot( andonLV, andonLV ) + 0.8 ) ); // light r5: local bounce, corners fall away
			}
			} // perf r5
		}`,fo="RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );",wo=n=>{let e=0;return n.split(fo).map((o,m,t)=>m<t.length-1?o+(e++<2?"if ( directLight.visible ) "+fo:fo):o).join("")},uo=`andonPrepare( normal );
`+wo(vo).replace("getPointLightInfo( pointLight, geometryPosition, directLight );",mo("getPointLightInfo( pointLight, geometryPosition, directLight );","pointLight")).replace("getSpotLightInfo( spotLight, geometryPosition, directLight );",mo("getSpotLightInfo( spotLight, geometryPosition, directLight );","spotLight","0.2")).replace("getDirectionalLightInfo( directionalLight, directLight );",`getDirectionalLightInfo( directionalLight, directLight );
		directLight.color *= mix( 1.0, uAndonSunIn, andonSkyW ) * mix( 1.0, andonWindow(), max( andonSkyW, andonCeilW ) ) * mix( vec3( 1.0 ), uAndonSunTint, max( andonSkyW * uAndonCeilF, andonCeilW ) );`).replace("vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );","vec3 irradiance = getAmbientLightIrradiance( ambientLightColor ) + mix( vec3( dot( andonBounceV, vec3( 0.2126, 0.7152, 0.0722 ) ) ), andonBounceV, 0.5 ) * andonTintV + andonFillV + andonFocusFillV;").replace("irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );","irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal ) * mix( 1.0, uAndonDay * mix( 0.62, uAndonCeilSky, uAndonCeilF ), andonSkyW );");((uo.match(/andonMask/g)||[]).length<2||!uo.includes("andonBounceV"))&&console.warn("[andon] lights chunk patch did not fully apply");const xo=d.ShaderChunk.lights_pars_begin.replace("float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );","float distanceFalloff = 1.0 / ( lightDistance * lightDistance + 0.28 );"),Ao=`
#if defined( ANDON_GLASS ) || defined( ANDON_ROOF )
	andonEnvK = mix( 1.0, 0.3, uAndonCeilF * uAndonDay ); // window glass always reflects the sky (dark glass, not a black hole); (sun r3) a focused room by day looks through it
#endif
#if defined( RE_IndirectDiffuse )
	irradiance *= andonAOv;
#endif
#if defined( RE_IndirectSpecular )
#ifdef ANDON_GLASS
	radiance *= 2.4; // (look r4) the sky in the glass, stronger than the bare 4 % (it read as a flat wash from outside)
#endif
	radiance *= andonEnvK * mix( 1.0, andonAOv, 0.6 );
	// (light r5: the generic room environment gives reflections only; as diffuse light it was an even
	// warm fill on every glossy piece in a lit room, so one-lamp scenes never fell off. By day it is
	// skylight and stays.)
	iblIrradiance *= min( andonEnvK, uAndonDay * 0.85 + 0.03 ) * andonAOv * mix( 1.0, uAndonCeilSky / 0.62, uAndonCeilF * andonSkyW ); // (sun r1: under a ceiling the sky comes in by the windows only)
#endif
	reflectedLight.directDiffuse *= mix( 1.0, andonAOv, 0.45 );
#include <lights_fragment_end>`,yo=`
varying vec3 vAndonWorld;
uniform vec4 uAndonRooms[ ${H} ];
uniform float uAndonLeak;
uniform vec3 uAndonBounce[ ${H} ];
uniform vec3 uAndonTint[ ${H} ];
uniform float uAndonLit[ ${H} ];
uniform float uAndonBounceK;
uniform vec4 uAndonDoors[ ${io} ];
uniform vec2 uAndonDoorMeta[ ${io} ];
uniform int uAndonDoorN;
uniform vec2 uAndonRoomDoorIn[ ${H} ];
uniform vec2 uAndonRoomWin[ ${H} ];
uniform vec3 uAndonOutFill;
uniform vec3 uAndonInFill;
uniform vec4 uAndonWin[ ${q} ];
uniform vec4 uAndonWinY[ ${q} ];
uniform int uAndonWinN;
uniform float uAndonWinOn;
uniform vec3 uAndonSunW;
// (sun r1) under a focused room's virtual ceiling the sun reaches inside only through its windows
uniform float uAndonCeil;     // 0 open top, 1 ceiling: how much of the sun comes only through the windows (sun r5: partly in the overview)
uniform float uAndonCeilF;    // (sun r5) 1: a focused room under its ceiling (its fills, exposure, glass view)
uniform float uAndonCeilSky;  // how much of the sky's fill still reaches a ceiled room (via its windows)
uniform float uAndonInExpo;   // the camera exposed for the room's inside (the sun patches run bright)
uniform vec3 uAndonSunTint;   // the sun through the glass, white-balanced for the inside: golden
uniform float uAndonCeilRoom; // the ceiled room's index
uniform vec3 uAndonWinSky;    // (sun r2) the sky's light through a window, as a soft area light facing in
uniform vec3 uAndonWinDusk;   // (look r4) dusk: the cool sky through every room's windows, a soft area light (no ceiling needed)
uniform vec4 uAndonLeaf;      // (sun r2) leaves outside the windows: (strength, distance out, lowest height, -)
uniform sampler2D uAndonLeafTex; // (sun r6) the canopy, baked
uniform vec4 uAndonWinF;      // the window build: (transom y0, transom y1, frame face, ceiling y)
uniform vec4 uAndonWinR;      // its reveal: (inner face, outer face, opening y0, opening y1)
uniform vec4 uAndonWinB[ ${q} ];  // blinds: (y0, y1, slat pitch, offset into the room); pitch 0: none
uniform vec4 uAndonWinB2[ ${q} ]; // blinds: (half slat depth, sin tilt, cos tilt, half thickness)
uniform vec4 uAndonPatchP[ ${q} ]; // each window's sun patch on the floor: centre, area
uniform vec4 uAndonPatchC[ ${q} ]; // its bounce: exitance (rgb), room-wide share (w)
uniform sampler2D uAndonSSAO;
uniform float uAndonSSAOK;
uniform mat4 uAndonAOVP;
uniform vec2 uAndonInvSize;
uniform int uAndonRoomN;
uniform vec4 uAndonSel;
uniform float uAndonEmph;
uniform float uAndonEmphK;
uniform float uAndonEdgeFade;
uniform vec4 uAndonFocus;
uniform float uAndonFocusOn;
uniform vec4 uAndonFocusC;
uniform vec3 uAndonFocusFill;
uniform float uAndonCutY;
uniform float uAndonDay;
uniform vec4 uAndonDrop;
uniform vec2 uAndonDropDir;
uniform float uAndonDropOn;
uniform float uAndonDropY;
uniform vec2 uAndonRoofA; // roofsky (ANDON_ROOF): the roof's fade, (alpha, dither seed)
uniform vec3 uAndonCapColor;
uniform float uAndonSunIn;
uniform float uAndonIsolate;
uniform vec4 uAndonPeek[ 4 ];  // (Dec 3) an isolated room's interior openings on its far walls: (side, plane, u0, u1)
uniform float uAndonPeekN;     //   side 0/1: the plane z = c, its outside at -z/+z; 2/3: x = c, outside -x/+x
// a point outside the isolated room is drawn when the camera sees it through one of those openings
// (the camera inside the opening's wall plane, the ray crossing that plane within the opening, under
// its 2.1 m head): the next room through the doorway, not the backdrop
bool andonPeek( vec3 p ) {
	for ( int i = 0; i < 4; i ++ ) {
		if ( float( i ) >= uAndonPeekN ) break;
		vec4 r = uAndonPeek[ i ];
		bool zp = r.x < 1.5;
		float sgn = mod( r.x, 2.0 ) > 0.5 ? 1.0 : -1.0;
		float cc = zp ? cameraPosition.z : cameraPosition.x, pc = zp ? p.z : p.x;
		if ( sgn * ( cc - r.y ) > 0.0 || sgn * ( pc - r.y ) < 0.0 ) continue; // the camera on the inside, the point beyond
		if ( sgn * ( zp ? uAndonDropDir.y : uAndonDropDir.x ) > 0.4 ) continue; // that wall is dropped (andonDropZone)
		float t = ( r.y - cc ) / ( pc - cc );
		vec3 q = cameraPosition + ( p - cameraPosition ) * t;
		float u = zp ? q.x : q.z;
		if ( u > r.z && u < r.w && q.y < 2.1 ) return true;
	}
	return false;
}
uniform sampler2D uAndonPlaster;
uniform float uAndonWinGlow;
uniform float uAndonWinView;  // (Dec 3) a focused room seen from above looks out through its glass too
uniform float uAndonWet;      // (Dec 3) the weather's rain: the view overcast, drops on the glass
uniform vec4 uAndonFakeP[ ${oo} ];
uniform vec4 uAndonFakeD[ ${oo} ];
uniform vec3 uAndonFakeC[ ${oo} ];
uniform int uAndonFakeN;
uniform float uAndonMaskSkip; // perf r5
uniform vec4 uAndonFakeGrid; // perf r5: an 8x8 grid over the glows' reach (x0, z0, 1/cell w, 1/cell d)
uniform int uAndonFakeCell[ 64 ]; // perf r5: per cell, a bit per glow that can reach it
uniform vec4 uAndonHaloP[ ${no} ];
uniform vec4 uAndonHaloS[ ${no} ];
uniform vec3 uAndonHaloC[ ${no} ];
uniform int uAndonHaloN;

vec3 andonBounceV = vec3( 0.0 );
float andonInRoomW = 0.0;
float andonSkyW = 0.0; // (r7) how "indoors" a fragment is for the moon, the sun-in mask and the sky fill
float andonCeilW = 0.0; // (sun r1) under the focused room's ceiling: its footprint and the room half of its walls
float andonIsoOut = 0.0;
vec3 andonUpV = vec3( 0.0, 1.0, 0.0 );
vec3 andonFillV = vec3( 0.0 );
vec3 andonFocusFillV = vec3( 0.0 );
vec3 andonTintV = vec3( 0.7 );
float andonAOv = 1.0;
float andonEnvK = 1.0;
int andonRoomIdx = -1;
// the (up to) two rooms this fragment belongs to, as light codes (index + 1), with soft weights,
// and the strongest door spill reaching it: computed once per fragment, so each light's mask is
// a couple of compares (no per-light loops or array lookups)
float andonR1 = 0.0, andonW1 = 0.0, andonR2 = 0.0, andonW2 = 0.0, andonSpillCode = 0.0, andonSpillW = 0.0;

// Focus cutaway: walls on the camera side of the focused room (and walls between the camera
// and the room) are cut down to a low stub. Back faces seen through the cut draw as a solid cap.
// A wall side drops when the camera is clearly on that side (d . n > 0.4, the same rule as the
// engine's framing). inb: how far into the room the band reaches (walls 0.1; things hung on a
// wall, such as mirrors, art and wall cabinets, 0.21).
bool andonDropZone( vec2 p, float inb ) {
	vec4 r = uAndonDrop; vec2 d = uAndonDropDir;
	const float outb = 0.2, ext = 0.2, th = 0.4;
	if ( -d.y > th && p.y > r.y - outb && p.y < r.y + inb && p.x > r.x - ext && p.x < r.z + ext ) return true;
	if ( d.y > th && p.y < r.w + outb && p.y > r.w - inb && p.x > r.x - ext && p.x < r.z + ext ) return true;
	if ( -d.x > th && p.x > r.x - outb && p.x < r.x + inb && p.y > r.y - ext && p.y < r.w + ext ) return true;
	if ( d.x > th && p.x < r.z + outb && p.x > r.z - inb && p.y > r.y - ext && p.y < r.w + ext ) return true;
	// anything standing between the camera and the room
	vec2 c = ( r.xy + r.zw ) * 0.5, h = ( r.zw - r.xy ) * 0.5;
	float along = dot( p - c, d );
	float reach = abs( d.x ) * h.x + abs( d.y ) * h.y;
	vec2 perp = vec2( -d.y, d.x );
	float side = abs( dot( p - c, perp ) ), halfW = abs( perp.x ) * h.x + abs( perp.y ) * h.y;
	return along > reach + 0.15 && along < reach + 3.5 && side < halfW + 0.1;
}

float andonHash( vec3 p ) {
	p = fract( p * 0.3183099 + 0.1 ); p *= 17.0;
	return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) );
}
float andonNoise( vec3 x ) {
	vec3 i = floor( x ), f = fract( x );
	f = f * f * ( 3.0 - 2.0 * f );
	return mix( mix( mix( andonHash( i ), andonHash( i + vec3( 1, 0, 0 ) ), f.x ),
	                 mix( andonHash( i + vec3( 0, 1, 0 ) ), andonHash( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
	            mix( mix( andonHash( i + vec3( 0, 0, 1 ) ), andonHash( i + vec3( 1, 0, 1 ) ), f.x ),
	                 mix( andonHash( i + vec3( 0, 1, 1 ) ), andonHash( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z );
}

// Per fragment: the room's own fill (a stand-in for bounce light), analytic ambient occlusion
// (bottoms of vertical faces, undersides, room corners, the exterior base), and how much
// environment reflection the spot gets (only where a room is lit, or in daylight).
void andonPrepare( vec3 nrm ) {
	vec3 wp = vAndonWorld;
	float inRoom = 0.0; vec4 rect = vec4( 0.0 );
	// (r7) floors: a room's light stops at its wall line (the outside feather painted a warm strip
	// along the base of the wall on a dark neighbour's floor); wall faces keep the feather
	float andonNy = normalize( ( vec4( nrm, 0.0 ) * viewMatrix ).xyz ).y;
	float andonOutF = ( andonNy > 0.7 ) ? -0.005 : 0.05;
	// (Nov 27, dream target) a room's fill is mostly light off the ceiling: floors and table tops
	// get all of it, walls about a third, so floors read lit without flattening the walls
	float andonFillUp = mix( 0.35, 1.0, smoothstep( 0.2, 0.9, andonNy ) );
	for ( int i = 0; i < ${H}; i ++ ) {
		if ( i >= uAndonRoomN ) break;
		vec4 r = uAndonRooms[ i ];
		vec2 o2 = max( r.xy - wp.xz, wp.xz - r.zw );
		// feathered across the wall's thickness (no band on wall ends), zero on its far face
		float w = 1.0 - smoothstep( -0.065, andonOutF, max( o2.x, o2.y ) );
		andonFillV += uAndonBounce[ i ] * w * andonFillUp;
		if ( w > inRoom ) { inRoom = w; rect = r; andonRoomIdx = i; }
		andonSkyW = max( andonSkyW, 1.0 - smoothstep( 0.075, 0.13, max( o2.x, o2.y ) ) ); // the house footprint, walls included
		if ( w > andonW1 ) { andonW2 = andonW1; andonR2 = andonR1; andonW1 = w; andonR1 = float( i + 1 ); }
		else if ( w > andonW2 ) { andonW2 = w; andonR2 = float( i + 1 ); }
	}
#ifdef ANDON_ROOF
	// roofsky: the roof (house.js buildRoof) is outside every room: no room fill, tint or lamp masks, and
	// the sky and the moon reach it (as up-facing surfaces in the footprint they counted as indoors)
	inRoom = 0.0; andonSkyW = 0.0; andonFillV = vec3( 0.0 ); andonW1 = 0.0; andonW2 = 0.0; andonR1 = 0.0; andonR2 = 0.0;
#endif
	if ( inRoom < 0.5 ) andonRoomIdx = -1;
	andonInRoomW = inRoom;
	// (r7) up-facing surfaces anywhere in the footprint (a doorway's threshold, the floor under a wall
	// line) count as indoors: as "outside" they caught the moon and the sky and read as warm leak lines
	// along the wall bases; vertical faces keep the room mask (outer walls stay moonlit)
	if ( normalize( ( vec4( nrm, 0.0 ) * viewMatrix ).xyz ).y < 0.7 ) andonSkyW = inRoom;
	andonUpV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
	if ( andonRoomIdx >= 0 ) andonTintV = uAndonTint[ andonRoomIdx ];
	andonFillV += uAndonOutFill * ( 1.0 - inRoom ); // the outside shell reads at night without lifting the rooms
	// light spilling through a doorway from the room on the other side (only this room's doors)
	vec2 andonDr = andonRoomIdx >= 0 ? uAndonRoomDoorIn[ andonRoomIdx ] : vec2( 0.0 );
	for ( int kk = 0; kk < 4; kk ++ ) {
		if ( float( kk ) >= andonDr.y ) break;
		int k = int( andonDr.x ) + kk;
		vec4 d = uAndonDoors[ k ]; vec2 dm = uAndonDoorMeta[ k ];
		float along = d.x < 0.5 ? wp.x : wp.z;
		float across = ( ( d.x < 0.5 ? wp.z : wp.x ) - d.y ) * dm.x;
		if ( across < -0.05 || across > 2.45 ) continue; // (r7: a deeper, stronger spill: dark rooms read dim, not dead)
		// (r6: a graded spill that fans out from the opening, so a lit room's light falls off into
		// its dark neighbour instead of stopping at the door line)
		float spread = 0.12 + 0.45 * clamp( across, 0.0, 1.8 );
		float e = smoothstep( d.z - spread, d.z + 0.08, along ) * ( 1.0 - smoothstep( d.w - 0.08, d.w + spread, along ) );
		float fo = 1.0 - clamp( across / 2.4, 0.0, 1.0 );
		float sw = 0.36 * e * fo * fo;
		if ( sw > andonSpillW ) { andonSpillW = sw; andonSpillCode = dm.y; }
	}
	vec3 wn = normalize( ( vec4( nrm, 0.0 ) * viewMatrix ).xyz );
	// outdoor glows (light r5): a lit room's light projected through its window opening onto
	// whatever is outside (a soft trapezoid on the lawn, the path, a shrub), and the bollards'
	// pools; inverse-square with soft edges, so nothing is a clipped rectangle or a crisp disc
	// perf r5: only the glows whose reach overlaps this fragment's grid cell are evaluated (the
	// lawn far from any glow skips the loop; exact same result, the cell masks are conservative)
	vec2 andonGc = ( wp.xz - uAndonFakeGrid.xy ) * uAndonFakeGrid.zw;
	int andonCm = 0;
	if ( uAndonFakeN > 0 && inRoom < 0.98 && andonGc.x >= 0.0 && andonGc.y >= 0.0 && andonGc.x < 8.0 && andonGc.y < 8.0 ) andonCm = uAndonFakeCell[ int( andonGc.y ) * 8 + int( andonGc.x ) ];
	if ( andonCm != 0 ) {
		vec3 andonGl = vec3( 0.0 );
		for ( int i = 0; i < ${oo}; i ++ ) {
			if ( i >= uAndonFakeN ) break;
			if ( ( ( andonCm >> i ) & 1 ) == 0 ) continue;
			vec4 P = uAndonFakeP[ i ]; vec4 D = uAndonFakeD[ i ];
			if ( D.w <= 0.0 ) {
				// a point glow (bollard head, tree uplight, spike, festoon bulb, lantern): D.xyz is its
				// axis (zero: all round) and -D.w the cosine its cone opens from
				vec3 L = P.xyz - wp; float d2 = dot( L, L );
				if ( d2 > P.w * P.w ) continue;
				vec3 l = L * inversesqrt( d2 + 1e-5 );
				float ndl = 0.8 * max( dot( wn, l ), 0.0 ) + 0.2 * clamp( dot( wn, l ) * 0.5 + 0.5, 0.0, 1.0 );
				float win = 1.0 - d2 / ( P.w * P.w ); win *= win;
				float cz = - D.w;
				float cone = dot( D.xyz, D.xyz ) > 0.01 ? smoothstep( cz - 0.3, cz + 0.25, dot( - l, D.xyz ) ) : 1.0;
				andonGl += uAndonFakeC[ i ] * ndl * win * cone / ( d2 + 0.12 );
			} else {
				// window: P = centre of the opening on the outer face, D = (out.x, out.z, half width, half height)
				vec3 o = vec3( D.x, 0.0, D.y );
				float dOut = dot( wp - P.xyz, o );
				if ( dOut < 0.0 || dOut > P.w ) continue;
				vec3 src = P.xyz - o * 0.9 + vec3( 0.0, 0.6, 0.0 ); // the room's light, inside and above
				vec3 v = wp - src;
				vec3 x = src + v * ( 0.9 / max( dot( v, o ), 1e-3 ) ); // where the ray crosses the glass
				float a = abs( dot( x - P.xyz, vec3( - o.z, 0.0, o.x ) ) ), h = abs( x.y - P.y );
				float m = ( 1.0 - smoothstep( D.z - 0.12, D.z + 0.4, a ) ) * ( 1.0 - smoothstep( D.w - 0.04, D.w + 0.22, h ) );
				vec3 l = - normalize( v );
				float ndl = 0.75 * max( dot( wn, l ), 0.0 ) + 0.25;
				andonGl += uAndonFakeC[ i ] * m * ndl * smoothstep( 0.03, 0.35, dOut ) * ( 1.0 - smoothstep( P.w * 0.55, P.w, dOut ) ) / ( dot( v, v ) + 0.35 );
			}
		}
		andonFillV += andonGl * ( 1.0 - max( inRoom, andonSkyW ) );
	}
	// moonlight scattered inside a room (light r5): dim and cool, from above (the open top of the
	// cut-away), so tops read lighter than sides and a dark room keeps its shapes
	// in a room with a lamp on, the eye is on the lamp: the moonlit level drops, so a one-lamp scene
	// falls off to dark instead of to a grey room
	float andonMoonK = andonRoomIdx >= 0 ? mix( 1.0, 0.4, smoothstep( 0.0, 0.05, uAndonLit[ andonRoomIdx ] ) ) : 1.0;
	andonFillV += uAndonInFill * max( inRoom, andonSkyW ) * andonMoonK * ( 0.55 + 0.45 * clamp( wn.y, 0.0, 1.0 ) );
	// bias-light halos (light r5): P = the screen's centre on the wall face, .w = 0 for a wall
	// facing x, 1 for one facing z; S = (half width, half height, into-room sign, falloff)
	if ( uAndonHaloN > 0 && inRoom > 0.5 ) {
		for ( int i = 0; i < ${no}; i ++ ) {
			if ( i >= uAndonHaloN ) break;
			vec4 P = uAndonHaloP[ i ], S = uAndonHaloS[ i ];
			vec3 dp = wp - P.xyz;
			float dn = ( P.w < 0.5 ? dp.x : dp.z ) * S.z;
			if ( dn < -0.03 || dn > 0.6 ) continue;
			vec2 q = abs( vec2( P.w < 0.5 ? dp.z : dp.x, dp.y ) ) - S.xy;
			float dOut = length( max( q, 0.0 ) );
			float facing = clamp( ( P.w < 0.5 ? wn.x : wn.z ) * S.z, 0.0, 1.0 );
			// (r6: a real wall wash: wide on the wall, and a little onto the console and floor in front)
			andonFillV += uAndonHaloC[ i ] * exp( - dOut / S.w ) * exp( - max( dn, 0.0 ) / 0.14 ) * ( 0.25 + 0.75 * facing ); // (r7: hugs the TV outline)
		}
	}
	if ( uAndonCeilF > 0.001 ) {
		vec2 andonCo = max( uAndonDrop.xy - wp.xz, wp.xz - uAndonDrop.zw );
		andonCeilW = ( max( andonCo.x, andonCo.y ) < 0.07 && wp.y < uAndonWinF.w ) ? uAndonCeilF : 0.0;
	}
	// (sun r1) under a focused room's ceiling the sun patches on its floor light the room: each patch
	// a soft area light facing up (walls and undersides near it warm up), plus an even share for the
	// light that bounced on (C.w)
	if ( ( uAndonCeilF > 0.001 || uAndonWinDusk.r + uAndonWinDusk.g + uAndonWinDusk.b > 0.0 ) && andonRoomIdx >= 0 ) {
		vec2 andonPr = uAndonRoomWin[ andonRoomIdx ];
		for ( int ii = 0; ii < 4; ii ++ ) {
			if ( float( ii ) >= andonPr.y ) break;
			int i = int( andonPr.x ) + ii;
			vec4 P = uAndonPatchP[ i ], C = uAndonPatchC[ i ];
			// (sun r2) skylight: the window's glass as a soft area light facing into the room (the floor
			// and walls by a window read brighter, also out of the sun), less where blinds hang
			vec4 W = uAndonWin[ i ], WY = uAndonWinY[ i ], WB = uAndonWinB[ i ];
			if ( WY.y > WY.x ) {
				bool wax = W.x < 0.5;
				float wsd = ( wax ? wp.z : wp.x ) > W.y ? 1.0 : -1.0;
				float wm = 0.5 * ( W.z + W.w ), wym = 0.5 * ( WY.x + WY.y );
				vec3 wd = wp - ( wax ? vec3( wm, wym, W.y ) : vec3( W.y, wym, wm ) );
				float wr2 = dot( wd, wd ) + 1e-3; vec3 wl = - wd * inversesqrt( wr2 );
				float wa = ( W.w - W.z ) * ( WY.y - WY.x );
				float wce = max( - ( wax ? wl.z : wl.x ) * wsd, 0.0 ) * 0.8 + 0.2 * max( - wl.y, 0.0 );
				float wcr = 0.8 * max( dot( wn, wl ), 0.0 ) + 0.2;
				float wbk = WB.z > 0.0 ? 1.0 - 0.6 * clamp( ( WB.y - WB.x ) / ( WY.y - WY.x ), 0.0, 1.0 ) : 1.0;
				andonFillV += uAndonWinSky * ( wa * wce * wcr * wbk / ( 3.14159 * wr2 + 0.5 * wa ) ) * inRoom * uAndonCeilF;
				// (look r4) at dusk the window glows cool into the room: a broader falloff than the direct
				// term (it stands for the sky's light and its first bounce), so the far wall still reads cool
				andonFillV += uAndonWinDusk * ( wa * wce * ( 0.9 * max( dot( wn, wl ), 0.0 ) + 0.1 ) * wbk / ( 2.3562 * wr2 + wa ) ) * inRoom;
			}
			if ( P.w <= 0.0 || uAndonCeilF <= 0.001 ) continue;
			vec3 d = P.xyz - wp; float r2 = dot( d, d ) + 1e-4; vec3 l = d * inversesqrt( r2 );
			float ce = clamp( - l.y + 0.08, 0.0, 1.0 );   // the patch faces up
			float cr = 0.8 * max( dot( wn, l ), 0.0 ) + 0.2;
			andonFillV += C.rgb * ( P.w * ce * cr / ( 3.14159 * r2 + 0.6 * P.w ) + C.w * andonFillUp * andonFillUp ) * inRoom * uAndonCeilF; // (sun r6: the room share mostly on floors and tops)
		}
	}
	float vert = 1.0 - clamp( wn.y, 0.0, 1.0 );
	float ao = mix( 1.0, mix( 0.45, 1.0, smoothstep( 0.0, 0.42, wp.y ) ), vert );
	ao *= mix( 1.0, 0.55, clamp( -wn.y, 0.0, 1.0 ) );
	if ( inRoom > 0.5 ) {
		float dx = min( wp.x - rect.x, rect.z - wp.x );
		float dz = min( wp.z - rect.y, rect.w - wp.z );
		float open = max( smoothstep( 0.07, 0.65, dx ), smoothstep( 0.07, 0.65, dz ) );
		ao *= mix( 0.6, 1.0, open );
	} else {
		ao *= mix( 0.62, 1.0, smoothstep( -0.26, 1.1, wp.y ) ); // exterior shell: darker toward the base
	}
	// screen-space AO (progressive refinement only), converged over many rotated kernels
	if ( uAndonSSAOK > 0.001 ) {
		// looked up where this surface was in the AO's own view, so it stays put while the camera moves
		vec4 andonAp = uAndonAOVP * vec4( wp, 1.0 );
		float s = texture2D( uAndonSSAO, andonAp.xy / andonAp.w * 0.5 + 0.5 ).r;
		ao = mix( ao, 1.0, 0.45 * uAndonSSAOK ) * mix( 1.0, s * s, uAndonSSAOK );
	}
	andonAOv = ao;
	if ( uAndonIsolate > 0.5 ) {
		vec2 andonIo = max( uAndonDrop.xy - wp.xz, wp.xz - uAndonDrop.zw );
		andonIsoOut = max( andonIo.x, andonIo.y ) > 0.012 ? 1.0 : 0.0;
	}
	float lit = andonRoomIdx < 0 ? 0.0 : uAndonLit[ andonRoomIdx ];
	andonEnvK = clamp( lit * 2.5 + uAndonDay * 0.85 + 0.06, 0.0, 1.0 ); // light r5: a lit room's glossy things reflect it
	if ( uAndonFocusOn > 0.5 ) {
		vec2 fo = max( uAndonFocus.xy - wp.xz, wp.xz - uAndonFocus.zw );
		andonFocusFillV = uAndonFocusFill * ( 1.0 - smoothstep( -0.05, 0.08, max( fo.x, fo.y ) ) );
	}
}

// Room emphasis: everything outside the selected room is dimmed a little (illustrative, not light).
// Focus adds a fade toward the frame edges for everything outside the room, so a neighbouring
// room is never sliced brightly by the frame.
float andonEmph() {
	if ( uAndonEmph <= 0.001 ) return 1.0;
	vec2 o2 = max( uAndonSel.xy - vAndonWorld.xz, vAndonWorld.xz - uAndonSel.zw );
	float inside = 1.0 - smoothstep( -0.02, 0.06, max( o2.x, o2.y ) );
	float k = 1.0 - uAndonEmphK * uAndonEmph;
	// isolation: the neighbouring floors and wall stubs are a dim silhouette that fades out
	// with distance from the room (to the night background; by day only part way)
	if ( uAndonIsolate > 0.5 ) k = mix( 1.0, mix( 0.3 + 0.2 * uAndonDay, uAndonDay * 0.45, smoothstep( 0.0, 1.1, max( o2.x, o2.y ) ) ), uAndonEmph );
	if ( uAndonEdgeFade > 0.5 ) {
		vec2 fc = gl_FragCoord.xy * uAndonInvSize;
		float e = min( min( fc.x, 1.0 - fc.x ), min( fc.y, 1.0 - fc.y ) );
		k *= mix( 1.0, mix( 0.3, 1.0, smoothstep( 0.0, 0.14, e ) ), uAndonEmph );
	}
	return mix( k, 1.0, inside );
}
// A light only reaches its own room, plus a little through the door openings of that room.
float andonMask( float code ) {
	if ( andonIsoOut > 0.5 ) return 0.0; // isolated focus: the faded surroundings receive no light
	if ( code > ${H}.5 ) return 1.0 - andonInRoomW; // outdoor lights: everything outside the rooms
	if ( code < 0.5 ) return 1.0;
	float m = ( abs( code - andonR1 ) < 0.5 ? andonW1 : 0.0 ) + ( abs( code - andonR2 ) < 0.5 ? andonW2 : 0.0 );
	if ( abs( code - andonSpillCode ) < 0.5 ) m = max( m, andonSpillW );
	return mix( uAndonLeak, 1.0, clamp( m, 0.0, 1.0 ) );
}
float andonBand( float x, float a, float b, float s ) { return smoothstep( a - s, a + s, x ) * ( 1.0 - smoothstep( b - s, b + s, x ) ); }
// (sun r2) A canopy of leaves on a plane a little way outside a window (an analytic gobo): q in
// metres along the wall and up. Leaves are ellipses scattered per 11 cm cell, thinned by a slow
// noise (branches and gaps) and only above uAndonLeaf.z, so the light through the upper panes,
// which lands deepest in the room, comes in dappled and the near part of each patch stays clean.
// sw: edge softness in leaf units (the sun's disc over the distance to the receiver).
// (sun r6) baked: one fetch from a tiling canopy texture (2.2 m a tile, see leafTexture) instead of
// 18 procedural leaves per fragment; only above uAndonLeaf.z (the light through the upper panes)
float andonLeaves( vec2 q, float sw ) {
	float occ = texture2D( uAndonLeafTex, q * ( 1.0 / 2.2 ) ).r;
	return 1.0 - 0.95 * occ * smoothstep( uAndonLeaf.z, uAndonLeaf.z + 0.35, q.y );
}
// (sun r1) Moon and sun reach a room's inside only through its windows when the room is under a
// ceiling (uAndonCeil 1: a focused room; the overview's rooms are open-top). Trace back toward the
// light through each of the room's own windows and test the reveal at the wall's inner and outer
// faces, the frame on the glass line (jambs, mullions, the transom band of head rail and lintel) and
// the blinds hung in front of the inner face. A slat (half depth h, tilt a with its outer edge up,
// half thickness k) seen along the ray covers h |sin a - cos a s| + k (cos a + sin a s) either side
// of its centre (s: the ray's rise per unit run through the wall), so the stripes are exact at any
// distance and need no shadow map.
float andonWindow() {
	vec3 andonDx = dFdx( vAndonWorld ), andonDy = dFdy( vAndonWorld ); // (taken before any branch)
	if ( uAndonCeil < 0.001 || ( andonRoomIdx < 0 && andonCeilW < 0.5 ) ) return 1.0;
	vec3 p = vAndonWorld, L = uAndonSunW;
	if ( p.y > uAndonWinF.w ) return 1.0; // wall tops, above the ceiling line
	float m = 0.0;
	vec2 wr = uAndonRoomWin[ andonRoomIdx >= 0 ? andonRoomIdx : int( uAndonCeilRoom + 0.5 ) ];  // this room's windows only
	for ( int ii = 0; ii < 4; ii ++ ) {
		if ( float( ii ) >= wr.y ) break;
		int i = int( wr.x ) + ii;
		vec4 w = uAndonWin[ i ], wy = uAndonWinY[ i ];
		bool ax = w.x < 0.5;                          // a wall along x (its normal along z)
		float pn = ax ? p.z : p.x, ln = ax ? L.z : L.x;
		float sd = pn > w.y ? 1.0 : -1.0;             // the room's side of the wall line
		if ( ln * sd > -1e-3 ) continue;              // the light is on the room's side of this wall
		float inv = 1.0 / ln;
		float tC = ( w.y - pn ) * inv;
		vec3 h = p + tC * L;
		float a = ax ? h.x : h.z;
		float s = 0.0012 + 0.001 * tC;                // a little softness (refined frames add the sun's disc)
		float fr = uAndonWinF.z, len = w.w - w.z;
		float e = andonBand( a, w.z + fr, w.w - fr, s ) * andonBand( h.y, wy.x, wy.y, s );
		e *= 1.0 - andonBand( h.y, uAndonWinF.x, uAndonWinF.y, s ); // the transom
		for ( int j = 1; j <= 2; j ++ ) {             // mullions
			if ( float( j ) > wy.w ) break;
			float mc = w.z + len * float( j ) / ( wy.w + 1.0 );
			e *= 1.0 - andonBand( a, mc - 0.018, mc + 0.018, s );
		}
		if ( e < 0.002 ) continue;
		// the reveal: the opening at the inner and the outer face
		float tI = ( w.y + sd * uAndonWinR.x - pn ) * inv, tO = ( w.y - sd * uAndonWinR.y - pn ) * inv;
		if ( tI > 0.0 ) { vec3 q = p + tI * L; e *= andonBand( ax ? q.x : q.z, w.z, w.w, s ) * andonBand( q.y, uAndonWinR.z, uAndonWinR.w, s ); }
		{ vec3 q = p + tO * L; e *= andonBand( ax ? q.x : q.z, w.z, w.w, s ) * andonBand( q.y, uAndonWinR.z, uAndonWinR.w, s ); }
		// leaves outside
		vec4 B = uAndonWinB[ i ], B2 = uAndonWinB2[ i ];
		bool andonOnSlat = B.z > 0.0 && abs( ( w.y + sd * B.w - pn ) * inv * ln ) < B2.x + 0.004 && p.y > B.x - 0.03 && p.y < B.y + 0.04;
		if ( uAndonLeaf.x > 0.001 && e > 0.002 && ! andonOnSlat ) {
			float tg = ( w.y - sd * ( uAndonWinR.y + uAndonLeaf.y ) - pn ) * inv;
			vec3 g = p + tg * L;
			e *= mix( 1.0, andonLeaves( vec2( ax ? g.x : g.z, g.y ), 0.04 + 0.012 * tg ), uAndonLeaf.x );
		}
		// blinds
		if ( B.z > 0.0 && e > 0.002 ) {
			float tb = ( w.y + sd * B.w - pn ) * inv;
			if ( tb * abs( ln ) > B2.x + 0.004 ) { // (sun r4: not the slats themselves: they catch the sun and glow)
				float yb = p.y + tb * L.y, g = L.y * inv;
				// the hit height's change across a pixel (analytic: no derivatives inside the loop)
				float fw = abs( andonDx.y - g * ( ax ? andonDx.z : andonDx.x ) ) + abs( andonDy.y - g * ( ax ? andonDy.z : andonDy.x ) );
				float rs = L.y / abs( ln );
				float hw = B2.x * abs( B2.y - B2.z * rs ) + B2.w * ( B2.z + B2.y * rs );
				float d = abs( fract( ( B.y - yb ) / B.z ) - 0.5 ) * B.z; // to the nearest slat's centre
				float sb = max( 0.0006 + 0.0012 * tb, 0.5 * fw );
				float open = smoothstep( hw - sb, hw + sb, d );
				open = mix( open, clamp( 1.0 - 2.0 * hw / B.z, 0.0, 1.0 ), smoothstep( 0.2, 0.45, fw / B.z ) ); // finer than a pixel: the mean
				open *= 1.0 - andonBand( yb, B.x - 0.022, B.x, 0.002 ); // the bottom rail
				e *= mix( 1.0, open, andonBand( yb, B.x - 0.022, B.y, 0.001 ) );
			}
		}
		m = max( m, e );
	}
	return mix( 1.0, m, uAndonCeil );
}
`,bo=`#include <clipping_planes_fragment>
#ifdef ANDON_WALL
	#ifdef ANDON_ROOF
		// roofsky: the roof view's roof fades in and out as a dither (the temporal frames average it)
		if ( fract( fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ) + uAndonRoofA.y ) >= uAndonRoofA.x ) discard;
	#endif
	#ifdef ANDON_CAP
		// roofsky: under the roof view's landed roof every wall stands full height, so the cut's section
		// caps (cut tops, raise ends) are all inside the walls; one coplanar with an outer face showed as a pale sliver
		if ( uAndonRoofA.x > 0.999 ) discard;
	#endif
	#ifdef ANDON_UPPER
		// form r5: camera-aware cut of the parts above the dollhouse cut (per wall segment)
		if ( vAndonWorld.y > vAndonUpH ) discard;
	#endif
	#ifdef ANDON_HUNG
		bool andonCut = uAndonDropOn > 0.5 && andonDropZone( vAndonWorld.xz, 0.21 ); // (sun r1) blinds go with their wall
	#else
		bool andonCut = uAndonDropOn > 0.5 && andonDropZone( vAndonWorld.xz, 0.1 );
	#endif
	if ( uAndonIsolate > 0.5 ) {
		// isolated focus: only the room's own walls (both halves of a shared wall) are drawn
		vec2 andonFo = max( uAndonDrop.xy - vAndonWorld.xz, vAndonWorld.xz - uAndonDrop.zw );
		if ( max( andonFo.x, andonFo.y ) > 0.115 && ! andonPeek( vAndonWorld ) ) discard; // (Dec 3: but the next room through an opening)
	}
	if ( andonCut && vAndonWorld.y > uAndonDropY ) discard;
	if ( andonCut ) {
		// form r6: a dropped stub reads as a section, toned like the cut caps (its outer faces
		// used to render as black unlit slabs): faces seen through the cut are the lighter cap,
		// the stub's own faces a touch darker, so it stays a solid block
		vec3 andonSn = normalize( cross( dFdx( vAndonWorld ), dFdy( vAndonWorld ) ) );
		vec3 andonSec = uAndonCapColor * ( gl_FrontFacing ? mix( 0.92, 1.3, abs( andonSn.y ) ) : 1.3 ) * andonEmph();
		#ifdef TONE_MAPPING
			andonSec = toneMapping( andonSec );
		#endif
		gl_FragColor = linearToOutputTexel( vec4( andonSec, 1.0 ) );
		return;
	}
	// walls are closed solids: a back face only shows through a cut (the drop band's edge, a
	// stub), so it is always drawn as the flat cap colour (no dark notch at band edges)
	if ( ! gl_FrontFacing ) {
		vec3 andonCap = uAndonCapColor * andonEmph();
		#ifdef TONE_MAPPING
			andonCap = toneMapping( andonCap );
		#endif
		gl_FragColor = linearToOutputTexel( vec4( andonCap, 1.0 ) );
		return;
	}
#elif !defined( ANDON_KEEP )
	if ( uAndonIsolate > 0.5 ) {
		vec2 andonFo = max( uAndonDrop.xy - vAndonWorld.xz, vAndonWorld.xz - uAndonDrop.zw );
		if ( max( andonFo.x, andonFo.y ) > 0.02 && ! andonPeek( vAndonWorld ) ) discard;
	}
	// things hung on a dropped wall (mirror cabinet, art, a wall TV) go with it
	if ( uAndonDropOn > 0.5 && vAndonWorld.y > 0.95 && andonDropZone( vAndonWorld.xz, 0.21 ) ) discard;
#endif
#ifdef ANDON_PLINTH
	// isolated focus: the room stands on its own, with no plinth slabs cropping the frame
	if ( uAndonIsolate > 0.5 ) discard;
	if ( uAndonDropOn > 0.5 ) {
		// form r6: under a single-room cutaway (the site vignettes) the slim base reads as part of
		// the section, in the cap tone (its unlit top and sides drew a hard black base line at night)
		vec3 andonPn = normalize( cross( dFdx( vAndonWorld ), dFdy( vAndonWorld ) ) );
		vec3 andonPc = uAndonCapColor * ( abs( andonPn.y ) > 0.5 ? 1.05 : 0.8 ) * andonEmph();
		#ifdef TONE_MAPPING
			andonPc = toneMapping( andonPc );
		#endif
		gl_FragColor = linearToOutputTexel( vec4( andonPc, 1.0 ) );
		return;
	}
#elif defined( ANDON_KEEP )
	if ( uAndonIsolate > 0.5 ) {
		vec2 andonPo = max( uAndonDrop.xy - vAndonWorld.xz, vAndonWorld.xz - uAndonDrop.zw );
		if ( max( andonPo.x, andonPo.y ) > 0.12 && ! andonPeek( vAndonWorld ) ) discard; // neighbours' floors are not drawn (but through an opening)
	}
#endif`,Mo=`#include <color_fragment>
#ifdef ANDON_PLASTER
	{
		vec3 andonFn = abs( cross( dFdx( vAndonWorld ), dFdy( vAndonWorld ) ) );
		vec2 andonPU = andonFn.y > max( andonFn.x, andonFn.z ) ? vAndonWorld.xz : ( andonFn.x > andonFn.z ? vAndonWorld.zy : vAndonWorld.xy );
		float andonN = texture2D( uAndonPlaster, andonPU * 0.33 ).r * 0.6 + texture2D( uAndonPlaster, andonPU * 1.27 + 0.37 ).r * 0.4;
		#ifdef ANDON_STUCCO
			// form r6: exterior stucco, a fine sand-float grain over the soft trowel tone
			float andonSt = texture2D( uAndonPlaster, andonPU * 4.1 + 0.21 ).r * 0.55 + texture2D( uAndonPlaster, andonPU * 11.3 + 0.67 ).r * 0.45;
			diffuseColor.rgb *= ( 0.93 + 0.12 * andonN ) * ( 0.9 + 0.17 * andonSt );
		#else
			// form r6: interior plaster stays subtle (judges: read as rock)
			diffuseColor.rgb *= 0.92 + 0.16 * andonN; // (Nov 27, judge r1: walls had half the target's texture; was 0.955 + 0.08)
			// (Dec 3, film round 6: in the 4K close-ups a wall half a metre away read as a flat fill; a
			// faint roller mottle, centimetres across, that the mipmaps average away in the wide shots)
			float andonM = texture2D( uAndonPlaster, andonPU * 3.1 + 0.11 ).r * 0.6 + texture2D( uAndonPlaster, andonPU * 13.7 + 0.53 ).r * 0.4;
			diffuseColor.rgb *= 0.98 + 0.04 * andonM; // (round 7: 0.07 read as blotches at 100 %)
		#endif
	}
#endif`,ko=`#include <normal_fragment_maps>
#ifdef ANDON_PLASTER
	{
		vec3 andonW = vAndonWorld;
		vec3 andonFn = abs( cross( dFdx( andonW ), dFdy( andonW ) ) );
		vec3 T, B; vec2 uv;
		if ( andonFn.y > max( andonFn.x, andonFn.z ) ) { uv = andonW.xz; T = vec3( 1.0, 0.0, 0.0 ); B = vec3( 0.0, 0.0, 1.0 ); }
		else if ( andonFn.x > andonFn.z ) { uv = andonW.zy; T = vec3( 0.0, 0.0, 1.0 ); B = vec3( 0.0, 1.0, 0.0 ); }
		else { uv = andonW.xy; T = vec3( 1.0, 0.0, 0.0 ); B = vec3( 0.0, 1.0, 0.0 ); }
		vec2 g = vec2( 0.0 );
		const float e = 1.0 / 256.0;
		for ( int o = 0; o < 2; o ++ ) {
			// barely-there painted plaster: lamps graze walls closely, so the relief stays tiny
			float sc = o == 0 ? 2.3 : 7.7, amp = o == 0 ? 0.0024 : 0.0011; // (Nov 27: about twice the relief)
			vec2 q = uv * sc + float( o ) * 0.53;
			float h0 = texture2D( uAndonPlaster, q ).r;
			g += amp * vec2( texture2D( uAndonPlaster, q + vec2( e, 0.0 ) ).r - h0, texture2D( uAndonPlaster, q + vec2( 0.0, e ) ).r - h0 ) / e;
		}
		#ifdef ANDON_STUCCO
			// form r6: stucco relief, fine enough to read as sand-float under a raking sun
			for ( int o = 0; o < 2; o ++ ) {
				float sc = o == 0 ? 9.0 : 23.0, amp = o == 0 ? 0.0032 : 0.0013;
				vec2 q = uv * sc + 0.31 + float( o ) * 0.29;
				float h0 = texture2D( uAndonPlaster, q ).r;
				g += amp * vec2( texture2D( uAndonPlaster, q + vec2( e, 0.0 ) ).r - h0, texture2D( uAndonPlaster, q + vec2( 0.0, e ) ).r - h0 ) / e;
			}
		#endif
		vec3 gv = ( viewMatrix * vec4( g.x * T + g.y * B, 0.0 ) ).xyz;
		normal = normalize( normal - ( gv - dot( gv, normal ) * normal ) );
	}
#endif`,Do=`#include <emissivemap_fragment>
#ifdef ANDON_GLASS
	if ( uAndonWinGlow > 0.001 ) {
		float andonGL = 0.0;
		for ( int i = 0; i < ${H}; i ++ ) {
			if ( i >= uAndonRoomN ) break;
			vec4 r = uAndonRooms[ i ];
			vec2 o = max( r.xy - vAndonWorld.xz, vAndonWorld.xz - r.zw );
			if ( max( o.x, o.y ) < 0.22 ) andonGL = max( andonGL, uAndonLit[ i ] );
		}
		// light r5: a dim warm interior seen through dark glass, not a lit panel. Strongest face-on
		// (looking into the room), fading toward grazing angles where the sky reflection takes over,
		// and a touch brighter toward the top of the pane (the lit room behind it).
		vec3 andonVd = normalize( vViewPosition );
		float andonFace = abs( dot( normalize( normal ), andonVd ) );
		float andonTop = smoothstep( 0.35, 1.25, vAndonWorld.y );
		totalEmissiveRadiance += vec3( 1.0, 0.58, 0.3 ) * min( 1.0, andonGL * 3.0 ) * uAndonWinGlow * ( 0.02 + 0.05 * andonTop ) * ( 0.35 + 0.65 * andonFace ); // (look r4: a little lower, the room shows through the glass now) // (r6: a warm interior glow that reads at blue hour)
	}
	// (sun r1) a focused room by day: the sunlit garden seen through its glass (the plot isn't drawn
	// around an isolated room, and dark glass read as a hole): the lawn below, sky above, and a band of
	// leaves on a plane a few metres out (with parallax), all bright, as from a room exposed for inside
	// (Dec 3) also a focused room seen from above (the app's room view): its glass was the bare backdrop
	float andonVK = max( uAndonCeilF, uAndonWinView );
	if ( andonVK > 0.001 && uAndonDay > 0.01 ) {
		vec3 andonRd = normalize( vAndonWorld - cameraPosition );
		vec3 andonQ = vAndonWorld + andonRd * 3.0;
		// soft clumps of sunlit leaves with darker hearts against a bright, over-exposed garden (a room
		// exposed for its inside sees its windows bright, the garden beyond them a little out of focus)
		float andonF = andonNoise( andonQ * 2.2 ) * 0.55 + andonNoise( andonQ * 5.9 + 3.1 ) * 0.3 + andonNoise( andonQ * 15.0 + 7.7 ) * 0.15;
		float andonClump = smoothstep( 0.44, 0.5, andonF + 0.06 * andonNoise( andonQ * 40.0 ) ), andonHeart = smoothstep( 0.52, 0.62, andonF );
		// (sun r6: warmer and contrastier: sunlit leaves golden, their hearts deep, the gaps a warm bright sky)
		vec3 andonView = mix( vec3( 0.62, 0.62, 0.36 ), vec3( 0.98, 0.93, 0.82 ), smoothstep( -0.6, 0.0, andonRd.y ) );
		andonView = mix( andonView, mix( vec3( 0.6, 0.6, 0.22 ), vec3( 0.9, 0.82, 0.42 ), andonNoise( andonQ * 9.0 ) ), andonClump );
		andonView = mix( andonView, vec3( 0.1, 0.15, 0.05 ), andonHeart * 0.9 );
		andonView = mix( andonView * vec3( 0.95, 0.68, 0.45 ) * 0.45, andonView, smoothstep( 0.45, 0.95, uAndonDay ) ); // (dimmer and golden toward sunset)
		// (Dec 3) rain: a grey sky, the garden darker and greener-grey, and drops on the pane (still: a
		// frame-stepped take holds them) that catch the light, with a few longer runs down the glass
		if ( uAndonWet > 0.001 ) {
			float andonL = dot( andonView, vec3( 0.2126, 0.7152, 0.0722 ) );
			vec3 andonGrey = mix( vec3( andonL ) * vec3( 0.86, 0.9, 0.96 ), andonView, 0.35 ) * mix( 0.62, 0.82, smoothstep( -0.2, 0.3, andonRd.y ) );
			andonView = mix( andonView, andonGrey, uAndonWet );
			float andonDrop = smoothstep( 0.74, 0.8, andonNoise( vAndonWorld * 70.0 ) ) + 0.6 * smoothstep( 0.7, 0.78, andonNoise( vAndonWorld * vec3( 46.0, 9.0, 46.0 ) + 5.3 ) );
			andonView = mix( andonView, andonView * 1.35 + vec3( 0.05 ), clamp( andonDrop, 0.0, 1.0 ) * uAndonWet * 0.7 );
		}
		totalEmissiveRadiance += andonView * uAndonDay * andonVK * 0.6;
		diffuseColor.rgb *= 1.0 - 0.8 * uAndonDay * andonVK; // clear glass: the view, not a lit grey pane
	}
#endif`,Po=`#ifdef ANDON_GLASS
	{
		float andonGc = clamp( abs( dot( normalize( normal ), normalize( vViewPosition ) ) ), 0.0, 1.0 );
		float andonGf = pow( 1.0 - andonGc, 5.0 );
		diffuseColor.a = mix( diffuseColor.a * 0.72, 1.0, andonGf );
	}
#endif`;function Co(){const o=.00859375,m=.11,t=Math.round(2.2/m),i=j(23),r=Array.from({length:36},()=>i()),p=(a,S)=>{const b=a/2.2*6,R=S/2.2*6,D=Math.floor(b),s=Math.floor(R);let w=b-D,f=R-s;w=w*w*(3-2*w),f=f*f*(3-2*f);const c=(h,A)=>r[(A%6+6)%6*6+(h%6+6)%6],l=(c(D,s)*(1-w)+c(D+1,s)*w)*(1-f)+(c(D,s+1)*(1-w)+c(D+1,s+1)*w)*f;return Math.min(1,Math.max(0,(l-.3)/.35))},v=Array.from({length:t*t},()=>[]);for(let a=0;a<t;a++)for(let S=0;S<t;S++)for(let b=0;b<2;b++){const R=(S+i())*m,D=(a+i())*m,s=i()*Math.PI;i()<p(R,D)&&v[a*t+S].push([R,D,Math.cos(s),Math.sin(s)])}const u=new Uint8Array(256*256*4);for(let a=0;a<256;a++)for(let S=0;S<256;S++){const b=(S+.5)*o,R=(a+.5)*o;let D=0;const s=Math.floor(b/m),w=Math.floor(R/m),f=[];for(let l=-1;l<=1;l++)for(let h=-1;h<=1;h++)f.push(...v[((w+l)%t+t)%t*t+((s+h)%t+t)%t]);for(const[l,h,A,P]of f){let F=b-l,M=R-h;if(F-=Math.round(F/2.2)*2.2,M-=Math.round(M/2.2)*2.2,F*F+M*M>.0064)continue;const x=(A*F+P*M)/.075,k=(-P*F+A*M)/.034,y=Math.sqrt(x*x+k*k);if(D=Math.max(D,1-Math.min(1,Math.max(0,(y-.92)/.16))),D>=1)break}const c=(a*256+S)*4;u[c]=u[c+1]=u[c+2]=Math.round(D*255),u[c+3]=255}const g=new d.DataTexture(u,256,256,d.RGBAFormat);return g.wrapS=g.wrapT=d.RepeatWrapping,g.magFilter=d.LinearFilter,g.minFilter=d.LinearMipmapLinearFilter,g.generateMipmaps=!0,g.needsUpdate=!0,g}function Wo(){const e=new Uint8Array(262144),o=j(11),m=[[8,.45],[16,.27],[32,.17],[64,.11]].map(([i,r])=>({n:i,a:r,g:Float32Array.from({length:i*i},()=>o())}));for(let i=0;i<256;i++)for(let r=0;r<256;r++){let p=0;for(const{n:u,a:g,g:a}of m){const S=r/256*u,b=i/256*u,R=Math.floor(S),D=Math.floor(b);let s=S-R,w=b-D;s=s*s*(3-2*s),w=w*w*(3-2*w);const f=(c,l)=>a[l%u*u+c%u];p+=g*((f(R,D)*(1-s)+f(R+1,D)*s)*(1-w)+(f(R,D+1)*(1-s)+f(R+1,D+1)*s)*w)}const v=(i*256+r)*4;e[v]=e[v+1]=e[v+2]=Math.round(p*255),e[v+3]=255}const t=new d.DataTexture(e,256,256,d.RGBAFormat);return t.wrapS=t.wrapT=d.RepeatWrapping,t.magFilter=d.LinearFilter,t.minFilter=d.LinearMipmapLinearFilter,t.generateMipmaps=!0,t.needsUpdate=!0,t}function Lo(){return{rooms:{value:Array.from({length:H},()=>new d.Vector4(0,0,0,0))},leak:{value:0},bounce:{value:Array.from({length:H},()=>new d.Vector3(0,0,0))},roomN:{value:0},sel:{value:new d.Vector4(0,0,0,0)},emph:{value:0},focus:{value:new d.Vector4(0,0,0,0)},focusOn:{value:0},focusC:{value:new d.Vector4(0,0,0,1)},focusFill:{value:new d.Vector3(0,0,0)},cutY:{value:99},day:{value:0},tint:{value:Array.from({length:H},()=>new d.Vector3(.7,.64,.57))},lit:{value:new Array(H).fill(0)},bounceK:{value:.045},doorMeta:{value:Array.from({length:io},()=>new d.Vector2(1,0))},doorN:{value:0},outFill:{value:new d.Vector3(0,0,0)},inFill:{value:new d.Vector3(0,0,0)},roomDoorIn:{value:Array.from({length:H},()=>new d.Vector2(0,0))},roomWin:{value:Array.from({length:H},()=>new d.Vector2(0,0))},doors:{value:Array.from({length:io},()=>new d.Vector4(0,0,0,0))},win:{value:Array.from({length:q},()=>new d.Vector4(0,0,0,0))},winY:{value:Array.from({length:q},()=>new d.Vector4(0,0,-1,0))},winN:{value:0},winOn:{value:1},sunW:{value:new d.Vector3(0,1,0)},ceil:{value:0},ceilF:{value:0},ceilSky:{value:.62},inExpo:{value:1},sunTint:{value:new d.Vector3(1,1,1)},ceilRoom:{value:0},winSky:{value:new d.Vector3(0,0,0)},winDusk:{value:new d.Vector3(0,0,0)},woodDetail:{value:null},leaf:{value:new d.Vector4(0,.7,1.55,0)},leafTex:{value:Co()},winF:{value:new d.Vector4(.975,1.1,.045,2.67)},winR:{value:new d.Vector4(.06,.16,.6,2.1)},winB:{value:Array.from({length:q},()=>new d.Vector4(0,0,0,0))},winB2:{value:Array.from({length:q},()=>new d.Vector4(0,0,1,0))},patchP:{value:Array.from({length:q},()=>new d.Vector4(0,0,0,0))},patchC:{value:Array.from({length:q},()=>new d.Vector4(0,0,0,0))},ssao:{value:null},ssaoK:{value:0},aoVP:{value:new d.Matrix4},invSize:{value:new d.Vector2(1,1)},emphK:{value:.25},edgeFade:{value:0},drop:{value:new d.Vector4(0,0,0,0)},dropDir:{value:new d.Vector2(0,1)},dropOn:{value:0},dropY:{value:.3},upH:{value:new Array(64).fill(1)},roofA:{value:new d.Vector2(1,0)},capColor:{value:new d.Color("#4b4640")},sunIn:{value:0},isolate:{value:0},plaster:{value:Wo()},winGlow:{value:0},peek:{value:Array.from({length:4},()=>new d.Vector4(0,0,0,0))},peekN:{value:0},winView:{value:0},wet:{value:0},fakeP:{value:Array.from({length:oo},()=>new d.Vector4(0,-99,0,0))},fakeD:{value:Array.from({length:oo},()=>new d.Vector4)},fakeC:{value:Array.from({length:oo},()=>new d.Vector3)},fakeN:{value:0},fakeGrid:{value:new d.Vector4(0,0,0,0)},maskSkip:{value:1},fakeCell:{value:new Array(64).fill(0)},haloP:{value:Array.from({length:no},()=>new d.Vector4)},haloS:{value:Array.from({length:no},()=>new d.Vector4(0,0,1,.1))},haloC:{value:Array.from({length:no},()=>new d.Vector3)},haloN:{value:0}}}const eo=12;function Vo(){return{pos:{value:Array.from({length:eo},()=>new d.Vector4(0,-99,0,0))},min:{value:Array.from({length:eo},()=>new d.Vector3)},max:{value:Array.from({length:eo},()=>new d.Vector3)},n:{value:0}}}function Bo(n){const e=new d.MeshDistanceMaterial;return e.onBeforeCompile=o=>{o.uniforms.uExPos=n.pos,o.uniforms.uExMin=n.min,o.uniforms.uExMax=n.max,o.uniforms.uExN=n.n,o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
uniform vec4 uExPos[ ${eo} ];
uniform vec3 uExMin[ ${eo} ];
uniform vec3 uExMax[ ${eo} ];
uniform int uExN;`).replace("#include <alphahash_fragment>",`#include <alphahash_fragment>
	for ( int i = 0; i < ${eo}; i ++ ) {
		if ( i >= uExN ) break;
		if ( distance( referencePosition, uExPos[ i ].xyz ) < 0.02
			&& all( greaterThan( vWorldPosition, uExMin[ i ] ) ) && all( lessThan( vWorldPosition, uExMax[ i ] ) ) ) discard;
	}`)},e.customProgramCacheKey=()=>"andon-excl-1",e}const So=`
#ifdef ANDON_WOOD
uniform sampler2D uAndonWoodDetail;
float andonWoodV = 0.5;
float andonWoodAt( vec2 uv ) {
	return 0.62 * texture2D( uAndonWoodDetail, uv * 8.0 ).r + 0.38 * texture2D( uAndonWoodDetail, uv * 10.96 + vec2( 0.317, 0.583 ) ).r;
}
#endif`,Fo=`
#ifdef ANDON_WOOD
	andonWoodV = andonWoodAt( vMapUv );
	diffuseColor.rgb *= 1.0 + ( andonWoodV - 0.5 ) * 0.7;
#endif`,po=d.ShaderChunk.bumpmap_pars_fragment.replace(/texture2D\( bumpMap, ([^;]*?) \)\.x/g,(n,e)=>`andonBumpH( ${e} )`).replace("vec2 dHdxy_fwd() {",`float andonBumpH( vec2 uv ) {
	#ifdef ANDON_WOOD
		return texture2D( bumpMap, uv ).x + 0.35 * andonWoodAt( uv );
	#else
		return texture2D( bumpMap, uv ).x;
	#endif
	}
	vec2 dHdxy_fwd() {`);po.includes("andonBumpH( vBumpMapUv + dSTdy )")||console.warn("[andon] wood bump patch did not apply");function ro(n,e){return n.onBeforeCompile=o=>{o.uniforms.uAndonRooms=e.rooms,o.uniforms.uAndonLeak=e.leak,o.uniforms.uAndonBounce=e.bounce,o.uniforms.uAndonRoomN=e.roomN,o.uniforms.uAndonSel=e.sel,o.uniforms.uAndonEmph=e.emph,o.uniforms.uAndonFocus=e.focus,o.uniforms.uAndonFocusOn=e.focusOn,o.uniforms.uAndonFocusC=e.focusC,o.uniforms.uAndonFocusFill=e.focusFill,o.uniforms.uAndonCutY=e.cutY,o.uniforms.uAndonDay=e.day,o.uniforms.uAndonTint=e.tint,o.uniforms.uAndonLit=e.lit,o.uniforms.uAndonBounceK=e.bounceK,o.uniforms.uAndonDoorMeta=e.doorMeta,o.uniforms.uAndonDoorN=e.doorN,o.uniforms.uAndonOutFill=e.outFill,o.uniforms.uAndonInFill=e.inFill,o.uniforms.uAndonRoomDoorIn=e.roomDoorIn,o.uniforms.uAndonRoomWin=e.roomWin,o.uniforms.uAndonDoors=e.doors,o.uniforms.uAndonWin=e.win,o.uniforms.uAndonWinY=e.winY,o.uniforms.uAndonWinN=e.winN,o.uniforms.uAndonWinOn=e.winOn,o.uniforms.uAndonSunW=e.sunW,o.uniforms.uAndonCeil=e.ceil,o.uniforms.uAndonCeilF=e.ceilF,o.uniforms.uAndonCeilSky=e.ceilSky,o.uniforms.uAndonInExpo=e.inExpo,o.uniforms.uAndonSunTint=e.sunTint,o.uniforms.uAndonCeilRoom=e.ceilRoom,o.uniforms.uAndonWinSky=e.winSky,o.uniforms.uAndonWinDusk=e.winDusk,o.uniforms.uAndonLeaf=e.leaf,o.uniforms.uAndonLeafTex=e.leafTex,o.uniforms.uAndonWinF=e.winF,o.uniforms.uAndonWinR=e.winR,o.uniforms.uAndonWinB=e.winB,o.uniforms.uAndonWinB2=e.winB2,o.uniforms.uAndonPatchP=e.patchP,o.uniforms.uAndonPatchC=e.patchC,o.uniforms.uAndonSSAO=e.ssao,o.uniforms.uAndonSSAOK=e.ssaoK,o.uniforms.uAndonAOVP=e.aoVP,o.uniforms.uAndonInvSize=e.invSize,o.uniforms.uAndonEmphK=e.emphK,o.uniforms.uAndonEdgeFade=e.edgeFade,o.uniforms.uAndonDrop=e.drop,o.uniforms.uAndonDropDir=e.dropDir,o.uniforms.uAndonDropOn=e.dropOn,o.uniforms.uAndonDropY=e.dropY,o.uniforms.uAndonUpH=e.upH,o.uniforms.uAndonRoofA=e.roofA,o.uniforms.uAndonCapColor=e.capColor,o.uniforms.uAndonSunIn=e.sunIn,o.uniforms.uAndonIsolate=e.isolate,o.uniforms.uAndonPlaster=e.plaster,o.uniforms.uAndonWinGlow=e.winGlow,o.uniforms.uAndonPeek=e.peek,o.uniforms.uAndonPeekN=e.peekN,o.uniforms.uAndonWinView=e.winView,o.uniforms.uAndonWet=e.wet,o.uniforms.uAndonFakeP=e.fakeP,o.uniforms.uAndonFakeD=e.fakeD,o.uniforms.uAndonFakeC=e.fakeC,o.uniforms.uAndonFakeN=e.fakeN,o.uniforms.uAndonMaskSkip=e.maskSkip,o.uniforms.uAndonFakeGrid=e.fakeGrid,o.uniforms.uAndonFakeCell=e.fakeCell,o.uniforms.uAndonWoodDetail=e.woodDetail,o.uniforms.uAndonHaloP=e.haloP,o.uniforms.uAndonHaloS=e.haloS,o.uniforms.uAndonHaloC=e.haloC,o.uniforms.uAndonHaloN=e.haloN,o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vAndonWorld;`).replace("#include <project_vertex>",`#include <project_vertex>
	vec4 andonWP = vec4( transformed, 1.0 );
	#ifdef USE_INSTANCING
		andonWP = instanceMatrix * andonWP;
	#endif
	vAndonWorld = ( modelMatrix * andonWP ).xyz;`),o.defines&&"ANDON_UPPER"in o.defines&&(o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
attribute vec4 aSeg;
uniform float uAndonUpH[ 64 ];
varying float vAndonUpH;
float andonUpAt( float i ) { return i > - 0.5 ? uAndonUpH[ int( i + 0.5 ) ] : 0.0; }`).replace("vAndonWorld = ( modelMatrix * andonWP ).xyz;",`vAndonWorld = ( modelMatrix * andonWP ).xyz;
	vAndonUpH = max( max( andonUpAt( aSeg.x ), andonUpAt( aSeg.y ) ), max( andonUpAt( aSeg.z ), andonUpAt( aSeg.w ) ) );`)),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
`+yo+So+`
#ifdef ANDON_UPPER
varying float vAndonUpH;
#endif`).replace("#include <lights_pars_begin>",xo).replace("#include <lights_fragment_begin>",uo).replace("#include <lights_fragment_end>",Ao).replace("#include <clipping_planes_fragment>",bo).replace("#include <color_fragment>",Mo).replace("#include <normal_fragment_maps>",ko).replace("#include <emissivemap_fragment>",Do).replace("#include <map_fragment>",`#include <map_fragment>
`+Fo).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
#ifdef ANDON_WOOD
	roughnessFactor = clamp( roughnessFactor * ( 1.0 + ( 0.5 - andonWoodV ) * 0.5 ), 0.0, 1.0 );
#endif`).replace("#include <bumpmap_pars_fragment>",po).replace("#include <opaque_fragment>",`outgoingLight *= andonEmph() * mix( 1.0, uAndonInExpo, uAndonCeilF );
`+Po+`
#include <opaque_fragment>`).replace("#include <dithering_fragment>",`#include <dithering_fragment>
	#if defined( TONE_MAPPING ) && ! defined( DITHERING )
	{
		float andonD1 = fract( sin( dot( gl_FragCoord.xy, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
		float andonD2 = fract( sin( dot( gl_FragCoord.xy + 0.37, vec2( 39.346, 11.135 ) ) ) * 24634.6345 );
		gl_FragColor.rgb += ( andonD1 + andonD2 - 1.0 ) / 255.0;
	}
	#endif`)},n.customProgramCacheKey=()=>"andon-v5",n}function Eo(n,e){const o=n.clone();return ro(o,e),n.transparent||(o.side=d.DoubleSide),o.defines={...n.defines||{},...o.defines||{},ANDON_WALL:""},n.userData&&n.userData.andonUpper&&(o.defines.ANDON_UPPER=""),o.userData={...n.userData,wallVariant:!0},o}function Go(n,e){const o=n.clone();return ro(o,e),o.defines={...n.defines||{},...o.defines||{},ANDON_KEEP:""},o.userData={...n.userData,keepVariant:!0},o}function go(n,e){return n.onBeforeCompile=o=>{o.uniforms.uAndonIsolate=e.isolate,o.uniforms.uAndonDrop=e.drop,o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vAndonWorld;`).replace("#include <project_vertex>",`#include <project_vertex>
	vec4 andonWP = vec4( transformed, 1.0 );
	#ifdef USE_INSTANCING
		andonWP = instanceMatrix * andonWP;
	#endif
	vAndonWorld = ( modelMatrix * andonWP ).xyz;`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vAndonWorld;
uniform float uAndonIsolate;
uniform vec4 uAndonDrop;`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
	if ( uAndonIsolate > 0.5 ) {
		vec2 andonFo = max( uAndonDrop.xy - vAndonWorld.xz, vAndonWorld.xz - uAndonDrop.zw );
		if ( max( andonFo.x, andonFo.y ) > 0.02 ) discard;
	}`)},n.customProgramCacheKey=()=>"andon-iso-basic",n}const V={wall:"#eee7dc",plinth:"#3a3631",floorWood:"#a39686",floorTile:"#b5aea4",oak:"#b98d61",oakLight:"#cfae86",walnut:"#6f5240",linen:"#d6ccbd",linenDark:"#a99c8a",sage:"#8d9886",clay:"#b4725a",wool:"#c3ad8b",woolDark:"#8e8272",ceramic:"#efebe3",porcelain:"#f3f1ec",stone:"#dcd6cc",charcoal:"#2f2d2a",ink:"#121314",cabinet:"#d9d2c6",cabinetSage:"#9aa595",leaf:"#5d7451",leafDark:"#465c3e",pot:"#c9b8a3",paper:"#f4ecdc",shade:"#ece4d4",cord:"#1e1d1b",glass:"#f6f1e6",silicone:"#d9d4cb",metal:"#8a857d",mirror:"#c3c9cb"};function $o(n,{quality:e="high"}={}){const o=(u,g={})=>{const a=ro(new d.MeshStandardMaterial({roughness:.9,metalness:0,...u}),n);return g.env&&(a.userData.env=g.env),g.plaster&&(a.defines={...a.defines||{},ANDON_PLASTER:""}),a},m=(u,g={})=>{const a=ro(new d.MeshPhysicalMaterial({roughness:.3,metalness:0,...u}),n);return g.env&&(a.userData.env=g.env),a},t=zo(e),i=(u,g=t.weave)=>m({color:u,roughness:1,map:g,bumpMap:t.weaveBump,bumpScale:.75,sheen:.32,sheenRoughness:.92,sheenColor:new d.Color(u).lerp(new d.Color("#ffffff"),.25)});t.woodDetail&&(n.woodDetail.value=t.woodDetail);const r=u=>{const g=o({color:u,roughness:.62,map:t.grain,roughnessMap:t.grainRough,bumpMap:t.grainBump,bumpScale:.25},{env:.35});return t.woodDetail&&(g.defines={...g.defines||{},ANDON_WOOD:""}),g},p={wall:o({color:V.wall,roughness:.94},{plaster:!0}),wallSide:o({color:"#ddd6cb",roughness:.95}),plinth:o({color:V.plinth,roughness:.92}),plinthTop:o({color:"#47423b",roughness:.9}),oak:r(V.oak),oakLight:r(V.oakLight),walnut:r(V.walnut),linen:i(V.linen),linenDark:i(V.linenDark),sage:i(V.sage),clay:i(V.clay),slate:i("#867e71"),bedding:i("#ece6dc"),wool:o({color:V.wool,roughness:1,map:t.rug,bumpMap:t.rugBump,bumpScale:.5}),woolDark:o({color:V.woolDark,roughness:1,map:t.rug,bumpMap:t.rugBump,bumpScale:.5}),ceramic:m({color:V.ceramic,roughness:.4,clearcoat:.6,clearcoatRoughness:.12},{env:.6}),porcelain:m({color:V.porcelain,roughness:.22,clearcoat:1,clearcoatRoughness:.06},{env:1}),stone:o({color:"#ffffff",map:t.stone,roughness:.3,roughnessMap:t.mottle},{env:.8}),charcoal:o({color:V.charcoal,roughness:.62},{env:.25}),ink:o({color:V.ink,roughness:.16,roughnessMap:t.mottle},{env:.9}),screen:o({color:"#0a0b0e",roughness:.16,roughnessMap:t.mottle},{env:1}),tvScreen:o({color:"#090a0d",roughness:.15,roughnessMap:t.mottle,emissive:new d.Color(0,0,0),emissiveMap:t.film},{env:1}),cabinet:o({color:"#f0ece5",roughness:.62,roughnessMap:t.mottle},{env:.35}),cabinetSage:o({color:"#7b8878",roughness:.82}),lacquer:o({color:"#f1ede6",roughness:.34,roughnessMap:t.mottle},{env:.9}),lacquerSage:o({color:"#76846f",roughness:.36,roughnessMap:t.mottle},{env:.9}),satin:o({color:"#d4d7d9",metalness:.8,roughness:.36,roughnessMap:t.mottle},{env:1}),leaf:o({color:V.leaf,roughness:.7,side:d.DoubleSide},{env:.2}),leafDark:o({color:V.leafDark,roughness:.75,side:d.DoubleSide}),pot:o({color:V.pot,roughness:.85}),metal:o({color:"#c9c6c0",metalness:1,roughness:.28},{env:1}),chrome:o({color:"#e3e5e7",metalness:1,roughness:.1},{env:1}),mirror:o({color:"#aeb6ba",metalness:.35,roughness:.12},{env:1}),books:o({vertexColors:!0,roughness:.85}),floorWood:o({color:"#ffffff",roughness:.82}),floorTile:o({color:"#ffffff",roughness:.6}),cord:o({color:V.cord,roughness:.6}),fixtureDark:o({color:"#2a2927",metalness:.6,roughness:.42},{env:.6}),fixtureLight:o({color:"#ebe7e0",roughness:.45},{env:.4}),brass:o({color:"#c49a5a",metalness:1,roughness:.32},{env:1}),silicone:o({color:V.silicone,roughness:.6}),cap:(()=>{const u=ro(new d.MeshBasicMaterial({color:"#4b4640"}),n);return u.defines={ANDON_PLASTER:""},u})(),contact:new d.MeshBasicMaterial({map:t.contact,transparent:!0,depthWrite:!1,color:"#000000",vertexColors:!0,opacity:1}),contactFixture:new d.MeshBasicMaterial({map:t.contact,transparent:!0,depthWrite:!1,color:"#000000",opacity:.6})};return go(p.contact,n),go(p.contactFixture,n),{mats:p,tex:t,std:o,phys:m,setEnv:u=>{for(const g of Object.values(p))!g.userData||!g.userData.env||(g.envMap=u,g.envMapIntensity=g.userData.env,g.needsUpdate=!0)}}}function E(n,e){const o=document.createElement("canvas");return o.width=n,o.height=e,o}function j(n){let e=n>>>0;return()=>{e=e+1831565813>>>0;let o=e;return o=Math.imul(o^o>>>15,o|1),o^=o+Math.imul(o^o>>>7,o|61),((o^o>>>14)>>>0)/4294967296}}function L(n,{repeat:e=!1,srgb:o=!0}={}){const m=new d.CanvasTexture(n);return o&&(m.colorSpace=d.SRGBColorSpace),e&&(m.wrapS=m.wrapT=d.RepeatWrapping),m.anisotropy=16,m}function lo(n,e){const o=E(n,n),m=o.getContext("2d"),t=m.createImageData(n,n);for(let i=0;i<n;i++)for(let r=0;r<n;r++){const p=Math.max(0,Math.min(255,e(r,i))),v=(i*n+r)*4;t.data[v]=t.data[v+1]=t.data[v+2]=p,t.data[v+3]=255}return m.putImageData(t,0,0),o}function Ro(n=512){const e=(v,u,g)=>{let a=Math.imul(v*374761393+u*668265263+g*2147483647,1274126177);return a^=a>>>13,a=Math.imul(a,1274126177),((a^a>>>16)>>>0)/4294967296},o=(v,u,g,a,S)=>{const b=v*g,R=u*a,D=Math.floor(b),s=Math.floor(R),w=b-D,f=R-s,c=w*w*(3-2*w),l=f*f*(3-2*f),h=(D%g+g)%g,A=(h+1)%g,P=(s%a+a)%a,F=(P+1)%a,M=e(h,P,S),x=e(A,P,S),k=e(h,F,S),y=e(A,F,S);return M+(x-M)*c+(k-M)*l+(M-x-k+y)*c*l},m=new Float32Array(n*n);let t=0;for(let v=0;v<n;v++){const u=v/n;for(let g=0;g<n;g++){const a=g/n,S=(o(a,u,3,2,1)-.5)*.06+(o(a,u,7,5,2)-.5)*.015,b=(u+S)*26,R=b-Math.floor(b),D=Math.pow(Math.max(0,Math.sin(Math.PI*R)),6)*(.55+.45*o(a,u,4,26,3)),s=o(a,u+S,6,180,4)-.5,w=o(a,u+S,40,230,5),f=Math.max(0,(w-.7)/.3)*(1-.6*D),c=Math.max(0,o(a,u,18,9,6)-.78)/.22,l=-.3*D+.22*s-.55*f*f+.1*c;m[v*n+g]=l,t+=l}}const i=t/(n*n),r=new Uint8Array(n*n);for(let v=0;v<n*n;v++)r[v]=Math.max(0,Math.min(255,Math.round((.5+(m[v]-i)*.9)*255)));const p=new d.DataTexture(r,n,n,d.RedFormat,d.UnsignedByteType);return p.wrapS=p.wrapT=d.RepeatWrapping,p.magFilter=d.LinearFilter,p.minFilter=d.LinearMipmapLinearFilter,p.generateMipmaps=!0,p.anisotropy=16,p.needsUpdate=!0,p}function zo(n){const e=n==="low"?128:256,o=j(7),m=n==="low"?128:1024,t=m/256,i=E(m,m),r=i.getContext("2d");r.fillStyle="#ffffff",r.fillRect(0,0,m,m);const p=[];for(let W=0;W<90;W++){const z=o()*m,T=.03+o()*.07,B=(.5+o()*2.2)*t,G=o()*6,O=(1+o()*3)*t;p.push([z,T,B,G,O]),r.strokeStyle=`rgba(92,60,30,${T})`,r.lineWidth=B,r.beginPath();for(let K=0;K<=m;K+=m/32)r[K?"lineTo":"moveTo"](K,z+Math.sin(K*.025/t+G)*O);r.stroke()}if(m>256){const W=j(29);for(let z=0;z<520;z++){const T=W()*m,B=.015+W()*.035,G=W()*6,O=(1+W()*3)*t,K=W()*m,Y=m*(.08+W()*.3);r.strokeStyle=`rgba(80,52,26,${B})`,r.lineWidth=.6+W()*1.1,r.beginPath();for(let $=K;$<=K+Y;$+=m/64)r[$===K?"moveTo":"lineTo"]($%m,T+Math.sin($*.025/t+G)*O);r.stroke()}}const v=L(i,{repeat:!0}),u=E(m,m),g=u.getContext("2d");g.fillStyle="rgb(200,200,200)",g.fillRect(0,0,m,m);for(const[W,z,T,B,G]of p){g.strokeStyle=`rgba(255,255,255,${z*3})`,g.lineWidth=T,g.beginPath();for(let O=0;O<=m;O+=m/32)g[O?"lineTo":"moveTo"](O,W+Math.sin(O*.025/t+B)*G);g.stroke()}const a=L(u,{repeat:!0,srgb:!1}),S=L(u,{repeat:!0,srgb:!1}),b=(()=>{const z=Array.from({length:144},()=>o()),T=(B,G)=>z[(G%12+12)%12*12+(B%12+12)%12];return(B,G)=>{const O=B/e*12,K=G/e*12,Y=Math.floor(O),$=Math.floor(K);let J=O-Y,to=K-$;return J=J*J*(3-2*J),to=to*to*(3-2*to),(T(Y,$)*(1-J)+T(Y+1,$)*J)*(1-to)+(T(Y,$+1)*(1-J)+T(Y+1,$+1)*J)*to}})(),R=new Float32Array(e*e);for(let W=0;W<e*1.6;W++){const z=Math.floor(o()*e),T=Math.floor(o()*e),B=8+Math.floor(o()*34),G=(o()-.4)*1;for(let O=0;O<B;O++)R[z*e+(T+O)%e]+=G*Math.sin(Math.PI*O/B)}const D=L(lo(e,(W,z)=>234+(b(W,z)-.5)*9+R[z*e+W]*8+((W>>1)+(z>>1))%2*4),{repeat:!0}),s=L(lo(e,(W,z)=>{const T=(W>>2)%2,B=(z>>2)%2;return 110+(T^B?Math.sin(Math.PI*(W%4+.5)/4):Math.sin(Math.PI*(z%4+.5)/4))*80+R[z*e+W]*28+(b(W*2,z*2)-.5)*14}),{repeat:!0,srgb:!1});D.repeat.set(3,3),s.repeat.set(3,3);const w=E(64,64),f=w.getContext("2d");f.fillStyle="rgb(200,200,200)",f.fillRect(0,0,64,64);for(let W=0;W<60;W++){const z=150+o()*105;f.fillStyle=`rgba(${z},${z},${z},0.35)`,f.beginPath(),f.arc(o()*64,o()*64,3+o()*9,0,Math.PI*2),f.fill()}const c=L(w,{repeat:!0,srgb:!1}),l=L(lo(e,(W,z)=>{const T=Math.min(W,z,e-1-W,e-1-z);return 232+(T>e*.06&&T<e*.085?-26:0)+(o()-.5)*22})),h=L(lo(e,(W,z)=>100+o()*90+((W>>1)+(z>>1))%2*50),{repeat:!0,srgb:!1});h.repeat.set(4,4);const A=E(e,e),P=A.getContext("2d");P.fillStyle="rgb(222,216,206)",P.fillRect(0,0,e,e);for(let W=0;W<e*6;W++){const z=o()<.5?180+o()*30:235+o()*20;P.fillStyle=`rgba(${z},${z-4},${z-10},${.25+o()*.4})`,P.fillRect(o()*e,o()*e,1+o()*1.5,1+o()*1.5)}for(let W=0;W<4;W++){P.strokeStyle=`rgba(170,160,148,${.12+o()*.1})`,P.lineWidth=.8+o(),P.beginPath();let z=o()*e,T=0;for(P.moveTo(z,T);T<e;)z+=(o()-.5)*18,T+=8+o()*10,P.lineTo(z,T);P.stroke()}const F=L(A,{repeat:!0}),M=256,x=144,k=E(M,x),y=k.getContext("2d"),C=y.createLinearGradient(0,0,0,x);C.addColorStop(0,"#1d2a4a"),C.addColorStop(.55,"#5b5a7a"),C.addColorStop(.72,"#d9895a"),C.addColorStop(1,"#2a1d1a"),y.fillStyle=C,y.fillRect(0,0,M,x),y.fillStyle="#17110f",y.beginPath(),y.moveTo(0,x);for(let W=0;W<=M;W+=8)y.lineTo(W,x*.74+Math.sin(W*.03)*6+Math.sin(W*.011+1)*10);y.lineTo(M,x),y.fill();const N=y.createRadialGradient(M/2,x/2,x*.3,M/2,x/2,M*.6);N.addColorStop(0,"rgba(0,0,0,0)"),N.addColorStop(1,"rgba(0,0,0,0.55)"),y.fillStyle=N,y.fillRect(0,0,M,x);const I=L(k),_=128,U=E(_,_),X=U.getContext("2d"),Z=X.createImageData(_,_);for(let W=0;W<_;W++)for(let z=0;z<_;z++){const T=Math.abs((z+.5)/_*2-1),B=Math.abs((W+.5)/_*2-1),G=Math.max(T-.4,0),O=Math.max(B-.4,0),K=Math.sqrt(G*G+O*O)/.6,Y=Math.pow(Math.max(0,1-K),1.7),$=(W*_+z)*4;Z.data[$]=Z.data[$+1]=Z.data[$+2]=0,Z.data[$+3]=Math.round(Y*255)}X.putImageData(Z,0,0);const so=L(U,{srgb:!1}),co=n==="low"?null:Ro(512);return{grain:v,grainRough:a,grainBump:S,weave:D,weaveBump:s,rug:l,rugBump:h,stone:F,film:I,contact:so,mottle:c,woodDetail:co}}function Ho(n,e,o,m=1,t="high"){const i=n==="tile"?t==="low"?128:256:t==="low"?64:128,r=Math.min(2048,Math.round(e*i)),p=Math.min(2048,Math.round(o*i)),v=r/e,u=p/o,g=E(r,p),a=g.getContext("2d"),S=E(r,p),b=S.getContext("2d"),R=E(r,p),D=R.getContext("2d"),s=j(m*97+13);if(b.fillStyle=n==="tile"?"rgb(132,132,132)":"rgb(200,200,200)",b.fillRect(0,0,r,p),n==="tile"){const c=[200,197,191],l=e*o<8?.3:.6;a.fillStyle=`rgb(${c})`,a.fillRect(0,0,r,p),D.fillStyle="rgb(240,240,240)",D.fillRect(0,0,r,p);const h=Math.max(2,Math.round(.008*v));for(let A=0;A*l<e+l;A++)for(let P=0;P*l<o+l;P++){const F=(s()-.5)*8,M=Math.round(A*l*v+h/2),x=Math.round(P*l*u+h/2),k=Math.round(l*v)-h,y=Math.round(l*u)-h;a.fillStyle=`rgb(${c[0]+F},${c[1]+F},${c[2]+F*.9})`,a.fillRect(M,x,k,y);for(let N=0;N<3;N++)a.fillStyle=`rgba(255,255,255,${.02+s()*.025})`,a.beginPath(),a.arc(M+s()*k,x+s()*y,(.08+s()*.12)*v,0,Math.PI*2),a.fill();const C=160+s()*22;D.fillStyle=`rgb(${C},${C},${C})`,D.fillRect(M,x,k,y),b.fillStyle="rgb(176,176,176)",b.fillRect(M,x,k,y),b.fillStyle="rgb(200,200,200)",b.fillRect(M+1,x+1,k-2,y-2)}a.fillStyle="rgba(104,101,96,0.85)";for(let A=0;A*l<e+l;A++)a.fillRect(Math.round(A*l*v-h/2),0,h,p);for(let A=0;A*l<o+l;A++)a.fillRect(0,Math.round(A*l*u-h/2),r,h)}else{const c=[163,148,131],l=.19;a.fillStyle=`rgb(${c})`,a.fillRect(0,0,r,p),D.fillStyle="rgb(210,210,210)",D.fillRect(0,0,r,p);for(let h=0;h*l<o+l;h++){let A=-s()*1.6;for(;A<e;){const P=1.1+s()*1.3,F=(s()-.5)*16;a.fillStyle=`rgb(${c[0]+F},${c[1]+F*.95},${c[2]+F*.88})`,a.fillRect(A*v+1,h*l*u+1,P*v-2,l*u-1.5);const M=150+s()*60;D.fillStyle=`rgb(${M},${M},${M})`,D.fillRect(A*v+1,h*l*u+1,P*v-2,l*u-1.5);for(let x=0;x<6;x++){const k=(h*l+s()*l)*u,y=.03+s()*.05;a.strokeStyle=`rgba(78,56,36,${y})`,a.lineWidth=.6+s()*1.2,a.beginPath(),a.moveTo(A*v,k);for(let C=1;C<=6;C++)a.lineTo((A+P*C/6)*v,k+Math.sin(C*1.7+x)*1.4);a.stroke()}s()<.08&&(a.fillStyle="rgba(80,56,36,0.12)",a.beginPath(),a.ellipse((A+P*s())*v,(h+.5)*l*u,6,2.5,0,0,Math.PI*2),a.fill()),a.fillStyle="rgba(58,44,32,0.32)",a.fillRect((A+P)*v-1,h*l*u,1.5,l*u),b.fillStyle="rgb(60,60,60)",b.fillRect((A+P)*v-1,h*l*u,1.5,l*u),A+=P}a.fillStyle="rgba(58,44,32,0.3)",a.fillRect(0,h*l*u-.75,r,1.5),b.fillStyle="rgb(50,50,50)",b.fillRect(0,h*l*u-1,r,2)}}const w=(c,l,h,A)=>{const P=a.createLinearGradient(c,l,h,A);return P.addColorStop(0,"rgba(30,24,18,0.2)"),P.addColorStop(.35,"rgba(30,24,18,0.07)"),P.addColorStop(1,"rgba(30,24,18,0)"),P},f=.4;return a.fillStyle=w(0,0,0,f*u),a.fillRect(0,0,r,f*u),a.fillStyle=w(0,p,0,p-f*u),a.fillRect(0,p-f*u,r,f*u),a.fillStyle=w(0,0,f*v,0),a.fillRect(0,0,f*v,p),a.fillStyle=w(r,0,r-f*v,0),a.fillRect(r-f*v,0,f*v,p),{map:L(g),bump:L(S,{srgb:!1}),rough:L(R,{srgb:!1})}}function Ko(){const e=E(128,128),o=e.getContext("2d"),m=o.createRadialGradient(128/2,128/2,0,128/2,128/2,128/2);m.addColorStop(0,"rgba(255,255,255,1)"),m.addColorStop(.18,"rgba(255,255,255,0.55)"),m.addColorStop(.45,"rgba(255,255,255,0.14)"),m.addColorStop(1,"rgba(255,255,255,0)"),o.fillStyle=m,o.fillRect(0,0,128,128);const t=new d.CanvasTexture(e);return t.colorSpace=d.SRGBColorSpace,t}function qo(n){const e=n==="sim"?128:64,o=64,m=E(e,o),t=m.getContext("2d");if(t.clearRect(0,0,e,o),n==="offline")t.fillStyle="rgba(24,24,26,0.92)",t.beginPath(),t.arc(32,32,27,0,Math.PI*2),t.fill(),t.strokeStyle="rgba(232,228,220,0.95)",t.lineWidth=5,t.lineCap="round",t.beginPath(),t.arc(32,32,14,0,Math.PI*2),t.stroke(),t.beginPath(),t.moveTo(22,42),t.lineTo(42,22),t.stroke();else if(n==="sim"){t.fillStyle="rgba(24,24,26,0.86)";const r=22;t.beginPath(),t.moveTo(r,10),t.lineTo(e-r,10),t.arc(e-r,32,22,-Math.PI/2,Math.PI/2),t.lineTo(r,54),t.arc(r,32,22,Math.PI/2,Math.PI*1.5),t.fill(),t.fillStyle="rgba(236,232,224,0.95)",t.font='600 26px -apple-system, "Helvetica Neue", Arial, sans-serif',t.textAlign="center",t.textBaseline="middle",t.fillText("SIM",e/2,33)}else n==="ring"&&(t.fillStyle="rgba(24,24,26,0.75)",t.beginPath(),t.arc(32,32,27,0,Math.PI*2),t.fill(),t.strokeStyle="rgba(255,214,160,1)",t.lineWidth=5,t.beginPath(),t.arc(32,32,15,0,Math.PI*2),t.stroke());const i=new d.CanvasTexture(m);return i.colorSpace=d.SRGBColorSpace,i}function No(n,{quality:e}={}){if(n.formGlass)return n;const o=n.oak,m=n.chrome&&n.chrome.envMap||n.ceramic&&n.ceramic.envMap||null,t=n.linen&&n.linen.map&&n.linen.map.image,i=e?e==="low":!!(t&&t.width<256),r=(u,g={})=>{const a=new d.MeshStandardMaterial({roughness:.9,metalness:0,...u});return a.onBeforeCompile=o.onBeforeCompile,a.customProgramCacheKey=o.customProgramCacheKey,g.env&&(a.userData.env=g.env,m&&(a.envMap=m,a.envMapIntensity=g.env)),g.plaster&&(a.defines={...a.defines||{},ANDON_PLASTER:""}),a};n.formGlass=r({color:"#5f6e6d",roughness:.04,transparent:!0,opacity:.93},{env:1}),n.formRender=r({color:"#ddd4c7",roughness:.97},{plaster:!0}),n.formRender.defines.ANDON_STUCCO="",n.formBase=r({color:"#8f877c",roughness:.86},{plaster:!0}),n.formEdge=r({color:"#c2b8a9",roughness:.7},{env:.15}),n.formArt=r({color:"#ffffff",map:Io(i?256:512),roughness:.86});const p=n.sage;n.formDuvet=r({color:p.color.clone(),roughness:1,map:p.map,bumpMap:To(i?128:256),bumpScale:3.2}),n.formAnthracite=r({color:"#3a3d40",roughness:.46,metalness:.2},{env:.6}),n.formBlack=r({color:"#1b1c1d",roughness:.32,metalness:.5},{env:.9});const v=_o(i?256:512);return n.formKnit=r({color:"#ffffff",vertexColors:!0,roughness:1,map:v.map,bumpMap:v.bump,bumpScale:2.4}),n}function _o(n){const e=o=>{const m=E(n,n),t=m.getContext("2d"),i=t.createImageData(n,n),r=j(o?53:59),p=24,v=n/p,u=36,g=n/u;for(let a=0;a<n;a++)for(let S=0;S<n;S++){const b=S%v/v,R=a%g/g,D=b<.5?b/.5:(1-b)/.5,s=(R+(b<.5?.5-b:b-.5)*.9)%1,w=Math.pow(Math.sin(Math.PI*s),.7)*Math.pow(D,.35),f=D<.12?.25:1,c=w*f,l=o?190+65*c+(r()-.5)*12:70+185*c+(r()-.5)*20,h=(a*n+S)*4;i.data[h]=i.data[h+1]=i.data[h+2]=Math.max(0,Math.min(255,l)),i.data[h+3]=255}return t.putImageData(i,0,0),m};return{map:L(e(!0),{repeat:!0}),bump:L(e(!1),{repeat:!0,srgb:!1})}}function To(n){const e=E(n,n),o=e.getContext("2d"),m=o.createImageData(n,n),t=j(41),i=4,r=n/i;for(let p=0;p<n;p++){const v=p%r/r,u=Math.pow(Math.sin(Math.PI*v),.55);for(let g=0;g<n;g++){const a=Math.min(p%r,r-p%r)<1.6*n/256&&(g*256/n>>2)%3!==0,S=70+150*u+(t()-.5)*18-(a?40:0),b=(p*n+g)*4;m.data[b]=m.data[b+1]=m.data[b+2]=Math.max(0,Math.min(255,S)),m.data[b+3]=255}}return o.putImageData(m,0,0),L(e,{repeat:!0,srgb:!1})}function Io(n){const e=E(n*3,n),o=e.getContext("2d"),m=j(29),t=(p,v)=>{o.save(),o.translate(p*n,0),o.beginPath(),o.rect(0,0,n,n),o.clip(),v(),o.restore()},i=n/512;t(0,()=>{o.fillStyle="#efe6d6",o.fillRect(0,0,n,n),o.fillStyle="#e4d6bf",o.fillRect(0,n*.62,n,n*.38),o.fillStyle="#b8674a",o.beginPath(),o.arc(n*.38,n*.6,n*.2,0,Math.PI*2),o.fill(),o.fillStyle="#8d9886",o.beginPath(),o.moveTo(0,n),o.lineTo(0,n*.66),o.bezierCurveTo(n*.25,n*.5,n*.5,n*.74,n*.78,n*.6),o.bezierCurveTo(n*.88,n*.55,n*.95,n*.58,n,n*.6),o.lineTo(n,n),o.closePath(),o.fill(),o.fillStyle="#6f7d6b",o.beginPath(),o.moveTo(n*.45,n),o.bezierCurveTo(n*.6,n*.78,n*.8,n*.74,n,n*.8),o.lineTo(n,n),o.closePath(),o.fill(),o.fillStyle="#d2a35c",o.beginPath(),o.arc(n*.74,n*.36,n*.045,0,Math.PI*2),o.fill(),o.strokeStyle="#3a3531",o.lineWidth=3*i,o.beginPath(),o.arc(n*.38,n*.6,n*.29,Math.PI*1.08,Math.PI*1.62),o.stroke()}),t(1,()=>{o.fillStyle="#ebe2d1",o.fillRect(0,0,n,n),o.fillStyle="#d2a35c",o.beginPath(),o.ellipse(n*.5,n*.3,n*.16,n*.16,0,0,Math.PI*2),o.fill(),o.fillStyle="#b4725a",o.beginPath(),o.moveTo(n*.3,n*.72),o.arc(n*.5,n*.72,n*.2,Math.PI,0),o.closePath(),o.fill(),o.fillStyle="#8d9886",o.beginPath(),o.moveTo(n*.56,n*.18),o.bezierCurveTo(n*.82,n*.26,n*.78,n*.5,n*.6,n*.56),o.bezierCurveTo(n*.66,n*.42,n*.66,n*.3,n*.56,n*.18),o.fill(),o.fillStyle="#3a3531",o.fillRect(n*.26,n*.72,n*.48,3*i),o.fillStyle="#c9b89c",o.fillRect(n*.36,n*.76,n*.28,n*.06)}),t(2,()=>{o.fillStyle="#3d3532",o.fillRect(0,0,n,n),o.fillStyle="#d6c09c",o.fillRect(n*.12,n*.1,n*.76,n*.42),o.fillStyle="#a6573c",o.fillRect(n*.12,n*.58,n*.76,n*.3)});const r=o.getImageData(0,0,n*3,n);for(let p=0;p<r.data.length;p+=4){const v=(m()-.5)*14;r.data[p]+=v,r.data[p+1]+=v,r.data[p+2]+=v*.9}return o.putImageData(r,0,0),L(e)}function ao(n){const e=j(n),o=128,m=new Float32Array(o*o);for(let i=0;i<m.length;i++)m[i]=e();const t=(i,r)=>(i%r+r)%r;return(i,r,p=8,v=p)=>{const u=Math.floor(i),g=Math.floor(r),a=i-u,S=r-g,b=a*a*(3-2*a),R=S*S*(3-2*S),D=(s,w)=>m[t(w,v)*o+t(s,p)];return(D(u,g)*(1-b)+D(u+1,g)*b)*(1-R)+(D(u,g+1)*(1-b)+D(u+1,g+1)*b)*R}}function Q(n,e,o){const m=E(n,e),t=m.getContext("2d"),i=t.createImageData(n,e);for(let r=0;r<e;r++)for(let p=0;p<n;p++){const[v,u,g]=o(p,r),a=(r*n+p)*4;i.data[a]=v,i.data[a+1]=u,i.data[a+2]=g,i.data[a+3]=255}return t.putImageData(i,0,0),m}function jo(n,{quality:e}={}){if(n.formOutdoor)return n.formOutdoor;No(n,{quality:e});const o=n.oak,m=e==="low",t=n.chrome&&n.chrome.envMap||null,i=(x,k={})=>{const y=new d.MeshStandardMaterial({roughness:.9,metalness:0,...x});return y.onBeforeCompile=o.onBeforeCompile,y.customProgramCacheKey=o.customProgramCacheKey,k.env&&(y.userData.env=k.env,t&&(y.envMap=t,y.envMapIntensity=k.env)),y},r=m?256:512,p=ao(3),v=ao(11),u=ao(23),g=(x,k,y)=>p(x*y,k*y,y)*.55+v(x*y*2,k*y*2,y*2)*.3+u(x*y*4,k*y*4,y*4)*.15,a=(x,k=!0)=>L(x,{repeat:!0,srgb:k}),S=Q(r,r,(x,k)=>{const y=x/r,C=k/r,N=g(y,C,4),I=u(y*96,C*96,96)*.6+v(y*48,C*128,48,128)*.4,_=.8+N*.3+(I-.5)*.36;return[60*_+16*(1-N),96*_+8*N,40*_]}),b=Q(r/2,r,(x,k)=>{const y=x/(r/2),C=k/r,N=v(y*16,C*16,16),I=u(y*64,C*128,64,128);let _=C<.05?[66,82,42]:C<.28?[70,55,41]:[116,90,64];C>=.28&&(_=_.map(X=>X*(.92+.1*Math.sin(C*38+N*3))));const U=I>.78&&C>.15?1.3:1;return _.map(X=>X*(.86+N*.24)*U)}),R=Q(r,r,(x,k)=>{const y=x/r,C=k/r,N=g(y,C,6),I=u(y*128,C*128,128),_=.9+(N-.5)*.12+(I>.8?-.06:0)+(I<.12?.04:0);return[206*_,202*_,194*_]}),D=Q(r,r,(x,k)=>{const y=x/r,C=k/r,N=g(y,C,4),I=u(y*96,C*32,96,32),_=.88+(N-.5)*.16+(I-.5)*.08;return[214*_,200*_,178*_]}),s=Q(r/2,r/2,(x,k)=>{const y=x/(r/2),C=k/(r/2),N=p(y*64,C*64,64),I=v(y*128,C*128,128),_=.62+N*.45-(I<.25?.25:0);return[170*_,162*_,150*_]}),w=(x,k)=>Math.abs(p(x*24,k*6,24,6)-.5)*2,f=Q(r/2,r/2,(x,k)=>{const y=x/(r/2),C=k/(r/2),N=v(y*8,C*4,8,4),I=.45+Math.pow(w(y,C),.55)*.5+(N-.5)*.2;return[205*I,200*I,192*I]}),c=Q(r/2,r/2,(x,k)=>{const y=40+Math.pow(w(x/(r/2),k/(r/2)),.55)*210;return[y,y,y]}),l=Oo(m?512:1024),h={t:{value:0},a:{value:0}},A=x=>{const{edgeFade:k,...y}=x,C=new d.MeshStandardMaterial({roughness:.82,metalness:0,side:d.DoubleSide,map:l,alphaTest:.5,alphaToCoverage:!m,vertexColors:!0,...y});return C.onBeforeCompile=(N,I)=>{o.onBeforeCompile(N,I),N.uniforms.uWindT=h.t,N.uniforms.uWindA=h.a,N.vertexShader=N.vertexShader.replace("#include <common>",`#include <common>
uniform float uWindT;
uniform float uWindA;
attribute float aSway;`).replace("#include <begin_vertex>",`#include <begin_vertex>
	if ( uWindA > 0.0 ) {
		vec4 andonW0 = vec4( transformed, 1.0 );
		#ifdef USE_INSTANCING
			andonW0 = instanceMatrix * andonW0;
		#endif
		andonW0 = modelMatrix * andonW0;
		float ph = dot( andonW0.xz, vec2( 0.37, 0.61 ) );
		float k = uWindA * aSway;
		transformed.x += k * ( sin( uWindT * 1.7 + ph ) * 0.6 + sin( uWindT * 3.3 + ph * 1.9 ) * 0.22 );
		transformed.z += k * sin( uWindT * 1.25 + ph * 1.3 ) * 0.45;
		transformed.y += k * sin( uWindT * 2.1 + ph * 0.7 ) * 0.12;
	}`),N.fragmentShader=N.fragmentShader.replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
		nonPerturbedNormal *= faceDirection;
	#endif`),N.fragmentShader=N.fragmentShader.replace("#include <alphatest_fragment>",`
	#ifdef USE_MAP
	{
		vec2 andonDx = dFdx( vMapUv * ${l.image.width}.0 ), andonDy = dFdy( vMapUv * ${l.image.width}.0 );
		float andonLod = max( 0.0, 0.5 * log2( max( dot( andonDx, andonDx ), dot( andonDy, andonDy ) ) ) );
		diffuseColor.a = min( 1.0, diffuseColor.a * ( 1.0 + andonLod * 0.3 ) );
	}
	#endif
	#ifdef FORM_EDGE_FADE
	{
		// a card seen edge-on smears its texture into streaks: fade it out as it turns away
		vec3 andonGN = normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) );
		float andonFacing = abs( dot( andonGN, normalize( vViewPosition ) ) );
		diffuseColor.a *= smoothstep( 0.12, 0.38, andonFacing );
	}
	#endif
	#include <alphatest_fragment>`)},k&&(C.defines={...C.defines||{},FORM_EDGE_FADE:""}),C.customProgramCacheKey=()=>o.customProgramCacheKey()+"|form-foliage"+(k?"-ef":""),C},P=new d.MeshDepthMaterial({depthPacking:d.RGBADepthPacking,map:l,alphaTest:.5,side:d.DoubleSide}),F=new d.MeshDistanceMaterial({map:l,alphaTest:.5,side:d.DoubleSide}),M={wind:h,atlas:l,lawn:i({color:"#ffffff",map:a(S),roughness:.96,vertexColors:!0}),soil:i({color:"#ffffff",map:a(b),roughness:1}),concrete:i({color:"#ffffff",map:a(R),roughness:.82,vertexColors:!0},{env:.15}),stone:i({color:"#ffffff",map:a(D),roughness:.78,vertexColors:!0},{env:.15}),gravel:i({color:"#ffffff",map:a(s),roughness:1,bumpMap:a(s,!1),bumpScale:2,vertexColors:!0}),kerb:i({color:"#ffffff",map:a(R),roughness:.85,vertexColors:!0}),bark:i({color:"#ffffff",map:a(f),bumpMap:a(c,!1),bumpScale:3,roughness:.95,vertexColors:!0}),leaf:A({edgeFade:!0}),grass:A({roughness:.9}),core:i({color:"#2c3f22",roughness:1}),fence:i({color:"#b48d6c",map:n.oak&&n.oak.map,roughness:.9,vertexColors:!0}),depth:P,distance:F};return n.formOutdoor=M,M}const Yo={maple:0,birch:1,olive:2,pine:3,box:4,laurel:5,grassA:6,grassB:7};function Oo(n){const e=n/2,o=n/4,t=E(n,e).getContext("2d"),i=j(77),r=(s,w,f,c=1)=>`hsla(${s},${w}%,${f}%,${c})`,p=(s,w)=>{t.save(),t.translate(s%4*o,Math.floor(s/4)*o),t.beginPath(),t.rect(0,0,o,o),t.clip(),w(),t.restore()},v=(s,w,f)=>{if(t.beginPath(),f==="maple")for(let l=0;l<=60;l++){const h=-Math.PI/2+l/60*Math.PI*2,A=Math.pow(Math.abs(Math.cos(2.5*(h+Math.PI/2))),.7),P=s*(.42+.58*A)*(1+.06*Math.sin(h*22)),F=Math.cos(h)*P*.95,M=Math.sin(h)*P-s*.15;l?t.lineTo(F,M):t.moveTo(F,M)}else{const l=f==="birch"?.07:0;for(let h=0;h<=36;h++){const A=h/36,P=A<.5?1:-1,F=A<.5?A*2:(1-A)*2,M=-s*F,x=w*Math.sin(Math.PI*Math.pow(F,f==="olive"?.85:.7))*(1+l*Math.sin(F*40));h?t.lineTo(P*x,M):t.moveTo(0,0)}}t.closePath()},u=(s,w,f,c,l,h,A,P)=>{t.save(),t.translate(s,w),t.rotate(f);const F=t.createLinearGradient(0,0,0,-c);if(F.addColorStop(0,A[0]),F.addColorStop(1,A[1]),v(c,l,h),t.fillStyle=F,t.fill(),t.strokeStyle=P,t.lineWidth=Math.max(.6,c*.035),t.beginPath(),t.moveTo(0,0),t.lineTo(0,-c*(h==="maple"?.75:.92)),t.stroke(),h==="maple")for(const M of[-1,1])for(const x of[.55,.95])t.beginPath(),t.moveTo(0,-c*.12),t.lineTo(M*c*.6*x,-c*(.15+.35*x)),t.stroke();t.restore()},g=(s,w,f)=>{t.strokeStyle=f,t.lineWidth=w,t.lineCap="round",t.beginPath(),s.forEach(([c,l],h)=>h?t.lineTo(c,l):t.moveTo(c,l)),t.stroke()},a=o/256;p(0,()=>{g([[128*a,250*a],[126*a,170*a],[100*a,110*a]],3*a,"#4a3b2c"),g([[126*a,170*a],[165*a,105*a]],2.5*a,"#4a3b2c");for(let s=0;s<16;s++){const w=i()*Math.PI*2,f=(20+i()*80)*a,c=128*a+Math.cos(w)*f,l=118*a+Math.sin(w)*f*.85,h=30+i()*18,A=82+i()*26;u(c,l,i()*Math.PI*2,(40+i()*16)*a,0,"maple",[r(A,42,h*.75),r(A-6,48,h)],r(A,30,h*.55))}}),p(1,()=>{for(let s=0;s<4;s++){const w=(40+s*55)*a,f=[[w,20*a]];for(let c=1;c<=6;c++)f.push([w+Math.sin(c*.7+s)*14*a,(20+c*38)*a]);g(f,1.6*a,"#5a4a3c");for(let c=1;c<f.length;c++)for(const l of[-1,1]){const h=78+i()*18,A=36+i()*14;u(f[c][0],f[c][1],l*(.9+i()*.6)+Math.PI,(24+i()*8)*a,(15+i()*3)*a,"birch",[r(h,50,A*.8),r(h-4,55,A)],r(h,35,A*.6)),i()<.6&&u(f[c][0]+(i()-.5)*10*a,f[c][1]+8*a,l*(.5+i()*.8)+Math.PI,(20+i()*6)*a,(13+i()*2)*a,"birch",[r(h+4,48,A*.85),r(h,52,A*1.05)],r(h,35,A*.6))}}}),p(2,()=>{for(let s=0;s<3;s++){const w=(50+s*70)*a,f=[];for(let c=0;c<=6;c++)f.push([w+Math.sin(c*.6+s*2)*18*a,(240-c*36)*a]);g(f,1.8*a,"#6d6455");for(let c=1;c<f.length;c++)for(const l of[-1,1]){const h=i()<.5,A=h?34+i()*8:58+i()*10;u(f[c][0],f[c][1],l*(.5+i()*.5),(38+i()*10)*a,(6+i()*1.5)*a,"olive",[r(88,h?14:10,A*.85),r(84,h?18:12,A)],r(80,10,A*.75))}}}),p(3,()=>{for(let s=0;s<7;s++){const w=(40+i()*176)*a,f=(40+i()*176)*a;g([[w,f+30*a],[w,f]],2.5*a,"#5b4330");for(let c=0;c<46;c++){const l=i()*Math.PI*2,h=(22+i()*30)*a,A=22+i()*14;t.strokeStyle=r(118+i()*20,30,A),t.lineWidth=1.3*a,t.beginPath(),t.moveTo(w,f),t.lineTo(w+Math.cos(l)*h,f+Math.sin(l)*h*.8),t.stroke()}}}),p(4,()=>{for(let s=0;s<260;s++){const w=i()*Math.PI*2,f=Math.sqrt(i())*115*a,c=85+i()*20,l=22+i()*16;u(128*a+Math.cos(w)*f,128*a+Math.sin(w)*f,i()*Math.PI*2,(12+i()*5)*a,(6+i()*2)*a,"ovate",[r(c,45,l*.8),r(c,50,l)],r(c,40,l*.7))}}),p(5,()=>{for(let s=0;s<26;s++){const w=i()*Math.PI*2,f=Math.sqrt(i())*95*a,c=95+i()*18,l=20+i()*14;u(128*a+Math.cos(w)*f,130*a+Math.sin(w)*f,i()*Math.PI*2,(46+i()*14)*a,(15+i()*3)*a,"ovate",[r(c,40,l*.75),r(c,46,l*1.2)],r(c,30,l*1.4))}});for(const[s,w,f]of[[6,46,.95],[7,60,.7]])p(s,()=>{for(let c=0;c<w;c++){const l=(128+(i()-.5)*120)*a,h=(i()-.5)*70*a,A=(.45+i()*.55)*250*f*a,P=72+i()*28,F=24+i()*20,M=i()<.12;t.fillStyle=M?r(52,30,50):r(P,48,F);const x=(2.2+i()*2.2)*a;t.beginPath(),t.moveTo(l-x,256*a),t.quadraticCurveTo(l+h*.3,256*a-A*.6,l+h,256*a-A),t.quadraticCurveTo(l+h*.3+x*.4,256*a-A*.6,l+x,256*a),t.closePath(),t.fill()}});const S=t.getImageData(0,0,n,e).data,b=new Uint8Array(n*e*4);for(let s=0;s<e;s++)for(let w=0;w<n;w++){const f=(s*n+w)*4,c=((e-1-s)*n+w)*4,l=S[f+3];b[c+3]=l,b[c]=S[f],b[c+1]=S[f+1],b[c+2]=S[f+2]}let R=new Uint8Array(n*e);for(let s=0;s<n*e;s++)R[s]=b[s*4+3]>8?1:0;for(let s=0;s<10;s++){const w=R.slice();for(let f=0;f<e;f++)for(let c=0;c<n;c++){const l=f*n+c;if(R[l])continue;let h=0,A=0,P=0,F=0;for(const[M,x]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=c+M,y=f+x;if(k<0||y<0||k>=n||y>=e)continue;const C=y*n+k;R[C]&&(h+=b[C*4],A+=b[C*4+1],P+=b[C*4+2],F++)}F&&(b[l*4]=h/F,b[l*4+1]=A/F,b[l*4+2]=P/F,w[l]=1)}R=w}const D=new d.DataTexture(b,n,e,d.RGBAFormat);return D.colorSpace=d.SRGBColorSpace,D.generateMipmaps=!0,D.minFilter=d.LinearMipmapLinearFilter,D.magFilter=d.LinearFilter,D.anisotropy=8,D.needsUpdate=!0,D}function Qo(n,e,o,{quality:m}={}){const t=n.oak,r=m==="low"?48:96,p=Math.min(1024,Math.round(e*r)),v=Math.min(1024,Math.round(o*r)),u=ao(5),g=ao(17),a=Math.max(1,Math.round(e/1.9)),S=Math.max(1,Math.round(o/2.2)),b=ao(29),R=new Float32Array(p*v),D=[e/2-.815,e/2+.815],s=[o*.295,o*.295+2.9],w=Q(p,v,(P,F)=>{const M=P/p*e,x=F/v*o;let k=.86+(u(M*1.2,x*1.2,128)-.5)*.14+(g(M*9,x*9,128)-.5)*.07;k+=(u(M*3.2+7,x*3.2,128)-.5)*.05,k+=Math.sin((M*.8+x*2.3)*3.1+u(M,x,128)*4)*.01;const y=b(M*60,x*60,128);y>.8?k*=.9:y<.12&&(k*=1.05);const C=M/e*a%1,N=x/o*S%1,I=Math.min(C,1-C)*e/a<.006||Math.min(N,1-N)*o/S<.006;I&&(k*=.55);for(const Z of D){const so=Math.exp(-(((M-Z)/.09)**2))*Math.max(0,Math.min(1,(x-s[0])/.4))*(.6+.4*g(M*2,x*.7,128));k*=1-.045*so;for(const co of s)k*=1-.07*Math.exp(-(((M-Z)/.13)**2+((x-co)/.22)**2))}const _=(M-e/2)/.5,U=(x-o*.3)/.7,X=Math.exp(-(_*_+U*U))*(.6+g(M*3,x*3,128)*.6);return k*=1-Math.min(.22,X*.2),R[F*p+P]=I?0:.55+(y-.5)*.5+(g(M*9,x*9,128)-.5)*.2,[176*k,174*k,168*k]}),f=L(w);f.anisotropy=8;const c=Q(p,v,(P,F)=>{const M=Math.max(0,Math.min(255,R[F*p+P]*255));return[M,M,M]}),l=L(c,{srgb:!1}),h=new d.MeshStandardMaterial({color:"#ffffff",map:f,bumpMap:l,bumpScale:.7,roughness:.72,metalness:0});h.onBeforeCompile=t.onBeforeCompile,h.customProgramCacheKey=t.customProgramCacheKey;const A=n.chrome&&n.chrome.envMap||null;return A&&(h.envMap=A,h.envMapIntensity=.25,h.userData.env=.25),h}export{Yo as FOLIAGE_CELLS,io as MAX_DOORS,eo as MAX_EXCL,oo as MAX_FAKE,no as MAX_HALO,H as MAX_ROOMS,q as MAX_WIN,V as PAL,ho as ROOM_CODE_STRIDE,qo as badgeTexture,Vo as createExclusion,$o as createKit,Lo as createUniforms,Bo as exclusionDistanceMaterial,Ho as floorTexture,Qo as formGarageFloor,No as formMaterials,jo as formOutdoorMaterials,Ko as glowTexture,go as isolateBasic,Go as keepVariant,ro as patchMaterial,j as rng,Eo as wallVariant};
