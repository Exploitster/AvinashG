import{$ as so,A as X,B as Jt,D as bt,F as te,G as Qe,H as St,I as u,J as Me,K as he,L as xe,M as B,N as Ve,O as $t,P as fe,Q as eo,R as to,S as Je,T as Le,U as oo,V as no,X as G,Y as be,_ as ao,a as Zt,aa as ro,b as Ze,c as ve,ea as io,ha as co,i as Kt,ia as lo,ja as po,ka as Z,la as $e,m as ye,n as Yt,oa as uo,p as ee,pa as ho,qa as fo,r as C,ra as wo,t as Ke,u as c,x as Ye,y as Qt,z as N}from"./chunk-KKTWR2HL.js";import"./chunk-O2XFH626.js";var et=class extends Qe{constructor(n=(s,r,p)=>p.set(s,r,Math.cos(s)*Math.sin(r)),t=8,a=8){super(),this.type="ParametricGeometry",this.parameters={func:n,slices:t,stacks:a};let s=[],r=[],p=[],x=[],v=1e-5,f=new c,g=new c,d=new c,h=new c,y=new c,b=t+1;for(let M=0;M<=a;M++){let P=M/a;for(let I=0;I<=t;I++){let F=I/t;n(F,P,g),r.push(g.x,g.y,g.z),F-v>=0?(n(F-v,P,d),h.subVectors(g,d)):(n(F+v,P,d),h.subVectors(d,g)),P-v>=0?(n(F,P-v,d),y.subVectors(g,d)):(n(F,P+v,d),y.subVectors(d,g)),f.crossVectors(h,y).normalize(),p.push(f.x,f.y,f.z),x.push(F,P)}}for(let M=0;M<a;M++)for(let P=0;P<t;P++){let I=M*b+P,F=M*b+P+1,V=(M+1)*b+P+1,L=(M+1)*b+P;s.push(I,F,L),s.push(F,V,L)}this.setIndex(s),this.setAttribute("position",new te(r,3)),this.setAttribute("normal",new te(p,3)),this.setAttribute("uv",new te(x,2))}copy(n){return super.copy(n),this.parameters=Object.assign({},n.parameters),this}};var Se=class e extends u{constructor(){let n=e.SkyShader,t=new no({name:n.name,uniforms:oo.clone(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Ze,depthWrite:!1});super(new xe(1,1,1),t),this.isSky=!0}};Se.SkyShader={name:"SkyShader",uniforms:{turbidity:{value:2},rayleigh:{value:1},mieCoefficient:{value:.005},mieDirectionalG:{value:.8},sunPosition:{value:new c},cloudScale:{value:2e-4},cloudSpeed:{value:2e-5},cloudCoverage:{value:.4},cloudDensity:{value:.4},cloudElevation:{value:.5},showSunDisc:{value:1},time:{value:0}},vertexShader:`
		uniform vec3 sunPosition;
		uniform float rayleigh;
		uniform float turbidity;
		uniform float mieCoefficient;

		varying vec3 vWorldPosition;
		varying vec3 vSunDirection;
		varying float vSunfade;
		varying vec3 vBetaR;
		varying vec3 vBetaM;
		varying float vSunE;

		// constants for atmospheric scattering
		const float e = 2.71828182845904523536028747135266249775724709369995957;
		const float pi = 3.141592653589793238462643383279502884197169;

		// wavelength of used primaries, according to preetham
		const vec3 lambda = vec3( 680E-9, 550E-9, 450E-9 );
		// this pre-calculation replaces older TotalRayleigh(vec3 lambda) function:
		// (8.0 * pow(pi, 3.0) * pow(pow(n, 2.0) - 1.0, 2.0) * (6.0 + 3.0 * pn)) / (3.0 * N * pow(lambda, vec3(4.0)) * (6.0 - 7.0 * pn))
		const vec3 totalRayleigh = vec3( 5.804542996261093E-6, 1.3562911419845635E-5, 3.0265902468824876E-5 );

		// mie stuff
		// K coefficient for the primaries
		const float v = 4.0;
		const vec3 K = vec3( 0.686, 0.678, 0.666 );
		// MieConst = pi * pow( ( 2.0 * pi ) / lambda, vec3( v - 2.0 ) ) * K
		const vec3 MieConst = vec3( 1.8399918514433978E14, 2.7798023919660528E14, 4.0790479543861094E14 );

		// earth shadow hack
		// cutoffAngle = pi / 1.95;
		const float cutoffAngle = 1.6110731556870734;
		const float steepness = 1.5;
		const float EE = 1000.0;

		float sunIntensity( float zenithAngleCos ) {
			zenithAngleCos = clamp( zenithAngleCos, -1.0, 1.0 );
			return EE * max( 0.0, 1.0 - pow( e, -( ( cutoffAngle - acos( zenithAngleCos ) ) / steepness ) ) );
		}

		vec3 totalMie( float T ) {
			float c = ( 0.2 * T ) * 10E-18;
			return 0.434 * c * MieConst;
		}

		void main() {

			vec4 worldPosition = modelMatrix * vec4( position, 1.0 );
			vWorldPosition = worldPosition.xyz;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			gl_Position.z = gl_Position.w; // set z to camera.far

			vSunDirection = normalize( sunPosition );

			vSunE = sunIntensity( vSunDirection.y );

			vSunfade = 1.0 - clamp( 1.0 - exp( ( sunPosition.y / 450000.0 ) ), 0.0, 1.0 );

			float rayleighCoefficient = rayleigh - ( 1.0 * ( 1.0 - vSunfade ) );

			// extinction (absorption + out scattering)
			// rayleigh coefficients
			vBetaR = totalRayleigh * rayleighCoefficient;

			// mie coefficients
			vBetaM = totalMie( turbidity ) * mieCoefficient;

		}`,fragmentShader:`
		varying vec3 vWorldPosition;
		varying vec3 vSunDirection;
		varying vec3 vBetaR;
		varying vec3 vBetaM;
		varying float vSunE;

		uniform float mieDirectionalG;
		uniform float cloudScale;
		uniform float cloudSpeed;
		uniform float cloudCoverage;
		uniform float cloudDensity;
		uniform float cloudElevation;
		uniform float showSunDisc;
		uniform float time;

		// gradient at a lattice corner; sinless hash so every GPU produces the same clouds
		vec2 gradient( vec2 i ) {
			vec3 p = fract( i.xyx * vec3( 0.1031, 0.1030, 0.0973 ) );
			p += dot( p, p.yzx + 33.33 );
			return fract( ( p.xx + p.yz ) * p.zy ) * 2.0 - 1.0;
		}

		// 2D gradient noise: isotropic lobes like Perlin at value-noise cost
		float noise( vec2 p ) {
			vec2 i = floor( p );
			vec2 f = fract( p );
			vec2 u = f * f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 ); // quintic fade
			float a = dot( gradient( i ), f );
			float b = dot( gradient( i + vec2( 1.0, 0.0 ) ), f - vec2( 1.0, 0.0 ) );
			float c = dot( gradient( i + vec2( 0.0, 1.0 ) ), f - vec2( 0.0, 1.0 ) );
			float d = dot( gradient( i + vec2( 1.0, 1.0 ) ), f - vec2( 1.0, 1.0 ) );
			return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y ) * 1.6; // ~[-1,1]
		}

		// fbm; per-octave drift makes clouds billow instead of scrolling as a rigid stamp
		float fbm( vec2 p, float drift ) {
			float result = 0.0;
			float amplitude = 1.0;
			for ( int i = 0; i < 4; i ++ ) {
				result += amplitude * noise( p );
				amplitude *= 0.5;
				p = p * 2.0 + drift;
			}
			return result;
		}

		// constants for atmospheric scattering
		const float pi = 3.141592653589793238462643383279502884197169;

		const float n = 1.0003; // refractive index of air
		const float N = 2.545E25; // number of molecules per unit volume for air at 288.15K and 1013mb (sea level -45 celsius)

		// optical length at zenith for molecules
		const float rayleighZenithLength = 8.4E3;
		const float mieZenithLength = 1.25E3;
		// 66 arc seconds -> degrees, and the cosine of that
		const float sunAngularDiameterCos = 0.999956676946448443553574619906976478926848692873900859324;

		// 3.0 / ( 16.0 * pi )
		const float THREE_OVER_SIXTEENPI = 0.05968310365946075;
		// 1.0 / ( 4.0 * pi )
		const float ONE_OVER_FOURPI = 0.07957747154594767;

		float rayleighPhase( float cosTheta ) {
			return THREE_OVER_SIXTEENPI * ( 1.0 + pow( cosTheta, 2.0 ) );
		}

		float hgPhase( float cosTheta, float g ) {
			float g2 = pow( g, 2.0 );
			float inverse = 1.0 / pow( 1.0 - 2.0 * g * cosTheta + g2, 1.5 );
			return ONE_OVER_FOURPI * ( ( 1.0 - g2 ) * inverse );
		}

		void main() {

			vec3 direction = normalize( vWorldPosition - cameraPosition );

			// optical length
			// cutoff angle at 90 to avoid singularity in next formula.
			float zenithAngle = acos( max( 0.0, direction.y ) );
			float inverse = 1.0 / ( cos( zenithAngle ) + 0.15 * pow( 93.885 - ( ( zenithAngle * 180.0 ) / pi ), -1.253 ) );
			float sR = rayleighZenithLength * inverse;
			float sM = mieZenithLength * inverse;

			// combined extinction factor
			vec3 Fex = exp( -( vBetaR * sR + vBetaM * sM ) );

			// in scattering
			float cosTheta = dot( direction, vSunDirection );

			float rPhase = rayleighPhase( cosTheta * 0.5 + 0.5 );
			vec3 betaRTheta = vBetaR * rPhase;

			float mPhase = hgPhase( cosTheta, mieDirectionalG );
			vec3 betaMTheta = vBetaM * mPhase;

			vec3 Lin = pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * ( 1.0 - Fex ), vec3( 1.5 ) );
			Lin *= mix( vec3( 1.0 ), pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * Fex, vec3( 1.0 / 2.0 ) ), clamp( pow( 1.0 - vSunDirection.y, 5.0 ), 0.0, 1.0 ) );

			// nightsky
			float theta = acos( direction.y ); // elevation --> y-axis, [-pi/2, pi/2]
			float phi = atan( direction.z, direction.x ); // azimuth --> x-axis [-pi/2, pi/2]
			vec2 uv = vec2( phi, theta ) / vec2( 2.0 * pi, pi ) + vec2( 0.5, 0.0 );
			vec3 L0 = vec3( 0.1 ) * Fex;

			// composition + solar disc
			float sundisc = clamp( ( cosTheta - sunAngularDiameterCos ) * 50000.0, 0.0, 1.0 ) * showSunDisc;
			vec3 sundiscColor = ( 760.0 * sundisc ) * min( vSunE * Fex, 80.0 );

			vec3 texColor = ( Lin + L0 ) * 0.04 + sundiscColor + vec3( 0.0, 0.0003, 0.00075 );

			// Clouds
			if ( direction.y > 0.0 && cloudCoverage > 0.0 ) {

				// Project to cloud plane (higher elevation = clouds appear lower/closer)
				float elevation = mix( 1.0, 0.1, cloudElevation );
				vec2 cloudUV = direction.xz / ( direction.y * elevation );
				cloudUV *= cloudScale;
				cloudUV += time * cloudSpeed;

				// Cloud density field
				float evolve = time * cloudSpeed * 300.0;
				float cloudNoise = clamp( fbm( cloudUV * 1000.0, evolve ) * 0.7 + 0.5, 0.0, 1.0 );

				// Large-scale coverage variation: clear gaps next to dense banks
				float region = noise( cloudUV * 300.0 ) * 0.37 + 0.5;
				float cov = clamp( cloudCoverage + ( region - 0.5 ) * 0.6, 0.0, 1.0 );

				// Carve clouds where noise rises above the coverage level
				float threshold = 1.0 - cov;
				float cloudMask = smoothstep( threshold, threshold + 0.3, cloudNoise );

				// Fade clouds near horizon (adjusted by elevation)
				float horizonFade = smoothstep( 0.0, 0.03 + 0.06 * cloudElevation, direction.y );
				cloudMask *= horizonFade;

				// Cloud lighting from the sky's own radiance
				float dayFactor = smoothstep( -0.08, 0.3, vSunDirection.y );
				vec3 sunColor = vSunE * Fex * 0.22 * 0.04; // 0.22 ~ albedo/pi, 0.04 = exposure; the aerial composite adds the eye-leg extinction
				vec3 skyAmbient = Lin * 0.04 + vec3( 0.0, 0.0003, 0.00075 );

				// Beer-powder self-shadow from the sampled density
				float depth = max( 0.0, cloudNoise - threshold );
				float beer = exp( depth * -4.0 );
				float powder = 1.0 - beer * beer; // beer*beer == exp(-8*depth)
				float shade = mix( 0.45, 1.0, clamp( beer * powder * 2.6, 0.0, 1.0 ) ); // 2.6 = 1/0.385, normalizes beer*powder peak to 1

				// Henyey-Greenstein forward lobe ( g = 0.7 ): silver lining on rims toward the sun
				float silver = clamp( 0.51 / pow( 1.49 - cosTheta * 1.4, 1.5 ), 0.0, 3.0 ); // 0.51=1-g^2, 1.49=1+g^2, 1.4=2g
				float edge = cloudMask * ( 1.0 - cloudMask ) * 4.0;

				vec3 cloudColor = skyAmbient + sunColor * shade;
				cloudColor += sunColor * silver * edge * 0.6;
				cloudColor *= max( dayFactor, 0.03 );

				// Cloud opacity via Beer's law: density sets how solid the clouds get
				float alpha = ( 1.0 - exp( depth * cloudDensity * -12.0 ) ) * horizonFade;

				// Occlude the sun disc/glow behind opaque cloud
				texColor -= L0 * 0.04 * alpha;

				// Composite through the atmosphere so distant clouds dissolve into haze
				vec3 cloudAerial = mix( texColor, cloudColor, Fex );
				texColor = mix( texColor, cloudAerial, alpha );

			}

			gl_FragColor = vec4( texColor, 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`};var ko=new c(0,1.47,.04),tt=new c(0,.37,.62),H=new c(0,.37,-.95),R=1.085,A=-.43,W=.36,ot=16738816;async function c0(e){let{canvas:n,base:t=""}=e,a=new lo({canvas:n,antialias:!0,powerPreference:"high-performance"});a.setPixelRatio(Math.min(window.devicePixelRatio||1,e.maxDpr||1.5)),a.outputColorSpace=ee,a.toneMapping=Kt,a.toneMappingExposure=.6,a.shadowMap.enabled=!0,a.shadowMap.type=Zt;let s=new bt,r=new ro(60,2,.02,4e3),p=new c().setFromSphericalCoords(1,C.degToRad(56),C.degToRad(212)),x=new Se;x.scale.setScalar(3500);let v=x.material.uniforms;v.turbidity.value=2.2,v.rayleigh.value=1.15,v.mieCoefficient.value=.004,v.mieDirectionalG.value=.8,v.sunPosition.value.copy(p),s.add(x);let f=await new ao().loadAsync(t+"places/himalaya-trek-backdrop.webp").catch(()=>null),g=f?Fo(f,a):null;g&&s.add(g);let d=new co(a),h=new bt,y=new Se;if(y.scale.setScalar(100),Object.keys(v).forEach(o=>{y.material.uniforms[o]&&(y.material.uniforms[o].value=v[o].value)}),h.add(y),g){let o=g.clone();o.scale.setScalar(100/Ue*.9),h.add(o)}s.environment=d.fromScene(h).texture,s.environmentIntensity=.6,s.fog=new Jt(9084080,85e-5);let b=new io(16773598,3.1);b.position.copy(p).multiplyScalar(40),b.castShadow=!0,b.shadow.mapSize.set(1024,1024);let M=b.shadow.camera;M.left=-1.1,M.right=1.1,M.top=1.1,M.bottom=-1.1,M.near=20,M.far=60,b.shadow.bias=-4e-4,b.shadow.radius=3,b.target.position.set(0,1,-.4),s.add(b,b.target),s.add(new so(11454698,7035460,.8));let P=new N;s.add(P);let I=No();I.repeat.set(1,220/14);let F=new G({map:I,bumpMap:I,bumpScale:1.6,roughness:.96,envMapIntensity:.4}),V=new u(new fe(14,220),F);V.rotation.x=-Math.PI/2,V.position.set(0,0,-100),V.receiveShadow=!0,P.add(V);let L=_o();L.repeat.set(60,70);let de=new u(new fe(1600,1800),new G({map:L,roughness:1,envMapIntensity:.3}));de.rotation.x=-Math.PI/2,de.position.set(0,-.02,-880),P.add(de),P.add(Oo());let pe=240,z=new Qt,at=Vo(),U=new Me(at,new G({vertexColors:!0,roughness:.95,side:ve,envMapIntensity:.35}),220),st=[],_=nt(11);for(let o=0;o<U.count;o++){let l=(o%2?1:-1)*(9+Math.pow(_(),1.4)*80);st.push({x:l,z:-_()*pe,s:.75+_()*.9,r:_()*6.28});let w=new X().setHSL(.37+_()*.05,.16+_()*.08,.1+_()*.05);U.setColorAt(o,w)}P.add(U);let ze=new Me(new $t(1,1),new G({color:9143160,roughness:.95,flatShading:!0}),70),rt=[];for(let o=0;o<ze.count;o++){let i=o%2?1:-1;rt.push({x:i*(4.6+_()*9),z:-_()*pe,s:.12+Math.pow(_(),3)*.9,r:_()*6.28})}ze.receiveShadow=!0,P.add(ze);let vo=$e([new B(.05,.06,1.1,8).translate(0,.55,0)]),_e=new Me(vo,new G({color:15262940,roughness:.6}),20),it=new Me(new xe(.105,.16,.105).translate(0,.95,0),new G({color:ot,emissive:ot,emissiveIntensity:.25,roughness:.3}),20),ct=[];for(let o=0;o<_e.count;o++)ct.push({x:(o%2?1:-1)*3.9,z:-Math.floor(o/2)*(pe/10)});P.add(_e,it);let E=new N;s.add(E);let Re=new N;E.add(Re);let Tt=new be({color:ot,roughness:.32,clearcoat:1,clearcoatRoughness:.12}),lt=new be({color:15658730,roughness:.35,clearcoat:.8,clearcoatRoughness:.15}),K=new G({color:1316119,roughness:.55,metalness:.1}),q=new G({color:2303272,roughness:.42,metalness:.65}),Ae=new G({color:12172996,roughness:.28,metalness:.95}),Ct=new G({color:1118481,roughness:.92}),dt=Tt.clone();dt.side=ve;let zt=new G({color:16742938,roughness:.3,metalness:.8}),pt=new u(oe((o,i,l)=>{let w=C.lerp(.03,-.44,o),S=C.lerp(.15,.235,Math.pow(o,.7)),O=C.lerp(.935,1.005,o)-.03*Math.pow(Math.abs(o-.55)*1.6,2),D=C.lerp(-.25,Math.PI+.25,i),j=Math.cos(D),J=Math.sin(D);l.set(Math.sign(j)*Math.pow(Math.abs(j),.55)*S,O-.16+Math.sign(J)*Math.pow(Math.abs(J),.42)*.16,w)},40,32),K);pt.castShadow=!0,pt.receiveShadow=!0,E.add(pt);for(let o of[-1,1]){let i=new u(oe((w,S,O)=>{let D=C.lerp(-.08,-.62,w),j=C.lerp(.78,1.1-.05*w,S),J=o*(C.lerp(.2,.25+.04*Math.sin(w*Math.PI),w)+.06*Math.sin(S*Math.PI)*Math.sin(w*Math.PI)+.02*w*S);O.set(J,j+.04*w*(1-S),D)},24,12),dt);i.castShadow=!0,i.receiveShadow=!0,E.add(i);let l=new u(oe((w,S,O)=>{let D=C.lerp(-.2,-.6,w),j=o*(.236+.02*w+.012*S);O.set(j+o*.004,1.06-.05*w+.025*S,D)},16,2),lt);l.material=l.material.clone(),l.material.side=ve,E.add(l)}let je=new u(new B(.045,.048,.012,32),q);je.position.set(0,.995,-.25),je.rotation.x=-.12,E.add(je);let ut=new u(new Je(.047,.004,8,40),Ae);ut.rotation.x=Math.PI/2-.12,ut.position.copy(je.position).add(new c(0,.006,0)),E.add(ut);let Rt=new u(oe((o,i,l)=>{let w=C.lerp(.15,Math.PI-.15,o),S=C.lerp(.25,.2,i);l.set(Math.cos(w)*S,1.03+Math.sin(w)*.06+i*.12,-.54-i*.24-Math.sin(w)*.03)},30,10),K);Rt.receiveShadow=!0,E.add(Rt);let we=new he(Ce(640,360));we.colorSpace=ee,we.anisotropy=8;let me=new N;me.position.set(0,1.155,-.6),me.rotation.x=-.62,E.add(me);let ht=new u(new Z(.205,.128,.03,4,.01),K);ht.position.z=-.016,ht.castShadow=!0,me.add(ht);let At=new u(new fe(.182,.103),new St({map:we,toneMapped:!1}));At.position.z=2e-4,me.add(At);let Et=new u(new fe(.186,.107),new be({color:0,roughness:.04,metalness:0,transparent:!0,opacity:.18,clearcoat:1}));Et.position.z=.001,me.add(Et);let yo=new u(oe((o,i,l)=>{let w=C.lerp(.2,.15,i)*(1-.25*Math.pow(i,6)),S=(o*2-1)*w,O=.045*(1-Math.pow(o*2-1,2));l.set(S,C.lerp(1.19,1.355,i),C.lerp(-.71,-.82,i)-O+.02*i*i)},24,16),new be({color:2897472,roughness:.03,metalness:0,transparent:!0,opacity:.12,depthWrite:!1,side:ve,clearcoat:1,envMapIntensity:.35}));E.add(yo);let Mo=new u(new Le(new Ve([new c(-.112,1.355,-.82),new c(0,1.355,-.865),new c(.112,1.355,-.82)]),32,.0022,6),new G({color:3819090,transparent:!0,opacity:.5,roughness:.2}));E.add(Mo);for(let o of[-1,1]){let i=new u(new xe(.012,.09,.016),q);i.position.set(o*.13,1.19,-.7),i.rotation.x=-.5,E.add(i)}let It=new u(oe((o,i,l)=>{let w=C.lerp(-.2,Math.PI+.2,o),S=C.lerp(.22,.12,i);l.set(Math.cos(w)*S,1.05+Math.sin(w)*.1-i*.26,-.72-i*.24)},30,10),K);It.castShadow=!0,E.add(It);let xo=new u(oe((o,i,l)=>{let w=C.lerp(.13,.06,i),S=(o*2-1)*w;l.set(S,.8-i*.08+.03*(1-Math.pow(o*2-1,2)),-.95-i*.34)},12,10),Tt);E.add(xo);let k=new N;Re.add(k);let ne=new c(0,1,.58).normalize();for(let o of[-1,1]){let i=Pt(new c(o*.105,H.y,H.z).addScaledVector(ne,.08),new c(o*.105,1.02,H.z+(1.02-H.y)/ne.y*ne.z),.026,Ae);k.add(i);let l=Pt(new c(o*.105,H.y,H.z),new c(o*.105,H.y,H.z).addScaledVector(ne,.46),.031,K);k.add(l);let w=new u(new B(.024,.026,.03,24),zt);w.position.set(o*.105,1.03,H.z+(1.03-H.y)/ne.y*ne.z),w.quaternion.setFromUnitVectors(new c(0,1,0),ne),k.add(w)}let ft=new u(new Z(.29,.022,.1,3,.008),q);ft.position.set(0,1.008,-.53),ft.quaternion.setFromUnitVectors(new c(0,1,0),ne),k.add(ft);let kt=new u(new Z(.11,.05,.05,3,.01),q);kt.position.set(0,1.055,-.49),k.add(kt);let bo=new Ve([new c(-W-.07,R+.012,A+.03),new c(-W,R+.006,A),new c(-.2,R-.008,A-.045),new c(0,R-.012,A-.06),new c(.2,R-.008,A-.045),new c(W,R+.006,A),new c(W+.07,R+.012,A+.03)]),Gt=new u(new Le(bo,80,.0125,16),q);Gt.castShadow=!0,k.add(Gt);let Wt=new u(new Z(.15,.03,.03,3,.012),K);Wt.position.set(0,R-.008,A-.06),k.add(Wt);let wt={};for(let o of[-1,1]){let i=new c(o,.05,.25).normalize(),l=new N;l.position.set(o*(W+.005),R+.007,A+.002),l.quaternion.setFromUnitVectors(new c(0,1,0),i);let w=new u(new B(.017,.017,.13,24,1),new G({map:jo(),roughness:.9,color:2763306}));l.add(w),k.add(l),wt[o]={group:l,axis:i};let S=new u(new Z(.05,.045,.05,3,.01),K);S.position.set(o*(W-.09),R+.005,A-.02),k.add(S);let O=new u(new Z(.035,.03,.04,2,.008),q);O.position.set(o*(W-.13),R+.002,A-.03),k.add(O);let D=new u(new Le(new Ve([new c(o*(W-.13),R+.002,A-.05),new c(o*(W-.05),R+0,A-.085),new c(o*(W+.05),R-.004,A-.075)]),24,.0055,8),Ae);k.add(D);let j=new u(new Z(.04,.03,.035,2,.006),o>0?K:q);j.position.set(o*(W-.15),R+.04,A-.01),k.add(j);let J=new Ve([new c(o*(W-.11),R-.004,A-.035),new c(o*(W-.06),R+.004,A-.125),new c(o*(W+.04),R+.006,A-.135),new c(o*(W+.085),R+.008,A-.06),new c(o*(W+.075),R+.008,A+.025)]);k.add(new u(new Le(J,40,.0065,8),q));let Ge=dt,We=new u(oe((De,m,T)=>{let $=J.getPoint(C.lerp(.08,.86,De)),Io=(m-.3)*.105*(.75+.25*Math.sin(De*Math.PI));T.set($.x,$.y+Io,$.z+.022*m*m-.004)},24,8),Ge);We.castShadow=!0,k.add(We);let ue=new u(new B(.016,.016,.02,20),lt);ue.position.set(o*(W+.082),R+.008,A+.025),ue.rotation.z=Math.PI/2,k.add(ue);let Fe=new c(o*(W+.03),R+.235,A-.2);k.add(Pt(new c(o*(W-.15),R+.025,A-.03),Fe.clone().add(new c(-o*.03,-.02,.01)),.0045,q));let ce=new N;ce.position.copy(Fe),ce.rotation.set(.12,o*.22,0);let Xe=new u(new Z(.12,.068,.024,4,.016),K);ce.add(Xe);let Be=new u(new fe(.104,.054),new G({color:10135476,metalness:1,roughness:.06,envMapIntensity:1.4}));Be.position.z=.0125,ce.add(Be),k.add(ce)}let Ee=new N;Ee.position.copy(H),k.add(Ee);let Y=new N;Y.rotation.order="YXZ",Ee.add(Y);let mt=new u(new Je(.315,.052,18,72),Ct);mt.rotation.y=Math.PI/2,mt.scale.set(1,1,1.05),Y.add(mt);let So=new xe(.024,.016,.026),Ft=new Me(So,Ct,108);for(let o=0,i=0;o<36;o++)for(let l=-1;l<=1;l++,i++){let w=(o+(l?.5:0))/36*Math.PI*2,S=.364-Math.abs(l)*.012;z.position.set(l*.034,Math.cos(w)*S,Math.sin(w)*S),z.rotation.set(-w,0,l*.35),z.scale.set(1,1,1),z.updateMatrix(),Ft.setMatrixAt(i,z.matrix)}Y.add(Ft);let Bt=new u(new Je(.268,.011,10,72),q);Bt.rotation.y=Math.PI/2,Y.add(Bt);let Dt=new u(new B(.045,.045,.1,24),Ae);Dt.rotation.z=Math.PI/2,Y.add(Dt);let Vt=[];for(let o=0;o<36;o++){let i=o/36*Math.PI*2,l=o%2?1:-1,w=new c(l*.04,Math.cos(i+.18*l)*.04,Math.sin(i+.18*l)*.04),S=new c(0,Math.cos(i)*.262,Math.sin(i)*.262);Vt.push(Bo(w,S,.0018))}Y.add(new u($e(Vt),Ae));let gt=new u(new eo(.07,.15,48,1),new G({color:11054514,metalness:.9,roughness:.35,side:ve}));gt.rotation.y=Math.PI/2,gt.position.x=-.07,Y.add(gt);let Lt=new u(new Z(.03,.09,.05,2,.01),zt);Lt.position.set(-.085,.09,.08),Ee.add(Lt);let Po=new u(oe((o,i,l)=>{let w=C.lerp(-.2,1.7,o),S=.39+.012*Math.sin(o*Math.PI);l.set((i*2-1)*.07,Math.cos(w)*S,-Math.sin(w)*S)},28,4),lt);Ee.add(Po);let Ut=new be({color:1842464,roughness:.62,sheen:.5,sheenRoughness:.5,sheenColor:new X(5593182),map:Ho()}),He=new G({color:8159623,roughness:.85,map:qo()}),To=new G({color:ot,roughness:.7}),[Co,zo]=await uo(t),vt={};for(let[o,i]of[[Co,1],[zo,-1]]){let l=fo(o.scene,Ut,He,i,{nails:!1,sleeve:!1});l.root.scale.setScalar(1.08),wo(l,Go),vt[i]=l,wt[i].group.add(l.root),Wo(l,i),l.root.updateMatrixWorld(!0)}let Ot=new N;E.add(Ot);let Q={};for(let o of[-1,1]){Q[o]={cuff:new u(new B(1,1,1,24,1,!0),Ut),fore:new u(new B(1,1,1,24,1,!0),He),band:new u(new B(1,1,1,24,1,!0),To),upper:new u(new B(1,1,1,24,1,!0),He),elbow:new u(new to(.064,24,16),He)};for(let i in Q[o])Q[o][i].castShadow=!0,Ot.add(Q[o][i])}let yt=1,Mt=1,Nt=!1,ge=4,ae=0,xt=0,se=0,qe=0,re=0,Ie=0,_t=!1,jt="",Ro=we.image.getContext("2d");function Ht(){let o=n.getBoundingClientRect();yt=Math.max(1,Math.round(o.width)),Mt=Math.max(1,Math.round(o.height)),a.setSize(yt,Mt,!1);let i=yt/Mt,l=C.degToRad(i>1.8?104:98);r.fov=C.radToDeg(2*Math.atan(Math.tan(l/2)/i)),r.aspect=i,r.updateProjectionMatrix()}Ht();let Ao=new Ke,qt=new Ye,ie=new c,ke=new c,Xt=new c;function Eo(o){if(Nt)return;let i=Math.min(.05,o.dt||.016);re+=i;let l=o.rev||0,w=3.5+l*5.2+(o.wheelie?6:0);ge+=(w-ge)*(1-Math.pow(.25,i)),ae+=ge*i,I.offset.y=ae/14%1,L.offset.y=ae/(1800/70)%1;let S=m=>{let T=(m+ae)%pe;return T>0&&(T-=pe),T};for(let m=0;m<st.length;m++){let T=st[m];z.position.set(T.x,0,S(T.z)+6),z.rotation.set(0,T.r,0),z.scale.setScalar(T.s),z.updateMatrix(),U.setMatrixAt(m,z.matrix)}U.instanceMatrix.needsUpdate=!0;for(let m=0;m<rt.length;m++){let T=rt[m];z.position.set(T.x,T.s*.3,S(T.z)+6),z.rotation.set(T.r,T.r*2,0),z.scale.set(T.s*1.3,T.s*.75,T.s),z.updateMatrix(),ze.setMatrixAt(m,z.matrix)}ze.instanceMatrix.needsUpdate=!0;for(let m=0;m<ct.length;m++){let T=ct[m];z.position.set(T.x,0,S(T.z)+6),z.rotation.set(0,0,0),z.scale.setScalar(1),z.updateMatrix(),_e.setMatrixAt(m,z.matrix),it.setMatrixAt(m,z.matrix)}_e.instanceMatrix.needsUpdate=!0,it.instanceMatrix.needsUpdate=!0;let O=o.holding?.55:o.wheelie&&o.wt<3?.4:.06+l*.02;xt+=(O-xt)*(1-Math.pow(5e-4,i));let D=(o.holding?.012:0)+l*.002;if(o.wheelie){let m=o.wt||0,T=.5;m<.25?D=.02:m<1.05?D=T*Ko(Te((m-.25)/.8)):m<3?D=T+Math.sin((m-1.05)*3.4)*.035+Math.sin((m-1.05)*7.3)*.01:m<3.5?D=T*(1-Yo(Te((m-3)/.5))):D=0,m>=3.5&&Ie===0&&(Ie=re)}else Ie=0;o.wheelie!==_t&&(_t=o.wheelie,o.wheelie||(se=0,qe=0));let j=o.wheelie?120:60,J=o.wheelie?14:11;qe+=((D-se)*j-qe*J)*i,se+=qe*i;let Ge=0;if(Ie){let m=re-Ie;Ge=Math.exp(-m*5)*Math.sin(m*19)*.03}let We=(4e-4+l*45e-5)*Math.sin(re*96)+(2e-4+l*2e-4)*Math.sin(re*151+1.3),ue=(Pe(ae*.55)*.012+Pe(ae*2.1+7)*.004)*Math.min(1,ge/12)*(se>.1?.2:1),Fe=Math.sin(re*.37)*.018+Pe(ae*.13+3)*.02;E.position.set(0,0,0),E.quaternion.identity(),E.position.sub(tt).applyAxisAngle(new c(1,0,0),se).add(tt),E.rotation.set(se,0,Fe),E.position.y+=ue+We,Re.position.y=-Ge,Re.position.z=-Ge*.6,Re.rotation.y=Math.sin(re*.9)*.012+Pe(ae*.4+11)*.015,Y.rotation.x-=ge*i/.36;let ce=vt[1];ce.root.parent.quaternion.setFromUnitVectors(new c(0,1,0),wt[1].axis),ce.root.parent.quaternion.multiply(Ao.setFromAxisAngle(new c(0,1,0),-xt)),E.updateMatrixWorld(!0);let Xe=ko.clone().sub(tt).applyAxisAngle(new c(1,0,0),se).add(tt);Xe.y+=ue*.55+We*.4,r.position.copy(Xe),qt.set(-.31+se*.42+ue*.6,Math.sin(re*.21)*.01,Fe*.5,"YXZ"),r.quaternion.setFromEuler(qt);for(let m of[-1,1]){vt[m].joints.wrist.getWorldPosition(ie),E.worldToLocal(ie),Xt.set(m*.215,1.3,.16),ke.set(m*.33,1.13,-.14);let $=ke.clone().sub(ie).normalize();Oe(Q[m].cuff,ie.clone().addScaledVector($,-.01),ie.clone().addScaledVector($,.085),.039,.047),Oe(Q[m].fore,ie.clone().addScaledVector($,.075),ke,.05,.062),Oe(Q[m].band,ie.clone().addScaledVector($,.085),ie.clone().addScaledVector($,.105),.0515,.0525),Oe(Q[m].upper,ke,Xt,.064,.075),Q[m].elbow.position.copy(ke)}let Be=Math.round(ge*3.6),De=[o.level,o.big,o.word,Math.round(l*10),Be].join("|");De!==jt&&(jt=De,Xo(Ro,we.image,o,l,Be),we.needsUpdate=!0),a.render(s,r)}return await a.compileAsync(s,r),{render:Eo,resize:Ht,destroy(){Nt=!0,po(a,s,[d])}}}var Go={"index-finger":[1.05,1.35,.7],"middle-finger":[1.12,1.4,.72],"ring-finger":[1.2,1.42,.7],"pinky-finger":[1.25,1.4,.65],thumb:[.55,.65]};function Wo(e,n){let t=e.root;t.quaternion.setFromEuler(new Ye(0,0,n>0?Math.PI/2:-Math.PI/2)),t.quaternion.premultiply(new Ke().setFromEuler(new Ye((n>0,-.75),0,0))),t.position.set(0,0,0),t.updateMatrixWorld(!0);let a=t.parent,s=new c,r=new c,p=0;for(let v of ho){let f=e.joints[v+"-phalanx-intermediate"];f&&(f.getWorldPosition(r),a.worldToLocal(r),s.add(r),p++)}let x=new c;e.joints["thumb-phalanx-distal"].getWorldPosition(x),a.worldToLocal(x),s.divideScalar(p).lerp(x,.35),t.position.set(-s.x,-s.y+(n>0,0),-s.z),t.position.y+=.005}var Ue=2600;function Fo(e,n){e.colorSpace=ee,e.anisotropy=n.capabilities.getMaxAnisotropy(),e.minFilter=Yt;let t=C.degToRad(210),a=e.image,s=a.width/a.height,r=Ue*t/s*.5,p=new B(Ue,Ue,r,160,1,!0,Math.PI-t/2,t),x=p.attributes.uv;for(let g=0;g<x.count;g++)x.setX(g,1-x.getX(g));let v=new St({map:e,side:Ze,transparent:!0,fog:!1,toneMapped:!1,depthWrite:!1}),f=new u(p,v);return f.position.y=r/2-Ue*Math.tan(C.degToRad(2.6)),f.renderOrder=-1,f}function oe(e,n,t){let a=new et((s,r,p)=>e(s,r,p),n,t);return a.computeVertexNormals(),a}function Bo(e,n,t){let a=n.clone().sub(e),s=a.length(),r=new B(t,t,s,5,1,!0);r.applyQuaternion(new Ke().setFromUnitVectors(new c(0,1,0),a.normalize()));let p=e.clone().add(n).multiplyScalar(.5);return r.translate(p.x,p.y,p.z),r}function Pt(e,n,t,a){let s=new u(new B(1,1,1,20,1,!1),a);return Oe(s,e,n,t,t),s.castShadow=!0,s}var Do=new c(0,1,0);function Oe(e,n,t,a,s){let r=t.clone().sub(n),p=r.length();e.geometry.parameters&&(e.geometry.parameters.radiusTop!==s||e.geometry.parameters.radiusBottom!==a)&&(e.geometry.dispose(),e.geometry=new B(s,a,1,24,1,!0)),e.scale.set(1,p,1),e.quaternion.setFromUnitVectors(Do,r.normalize()),e.position.copy(n).add(t).multiplyScalar(.5)}function Vo(){let e=[],n=new B(.1,.22,3,6);n.translate(0,1.5,0),Uo(n,4863270);let t=n.toNonIndexed();t.deleteAttribute("normal"),t.deleteAttribute("uv"),e.push(t);let a=nt(5),s=14;for(let p=0;p<s;p++){let x=p/(s-1),v=C.lerp(2.4,.35,Math.pow(x,.85))*(.85+a()*.3),f=C.lerp(2.2,1.2,x),g=1.2+x*10.2;e.push(Lo(v,f,g,26,a))}let r=$e(e);return r.computeVertexNormals(),r}function Lo(e,n,t,a,s){let r=[],p=[],x=new X(5662810),v=new X(1844768),f=[];for(let d=0;d<a;d++){let h=d/a*Math.PI*2+s()*.15,y=d%2===0,b=e*(y?.95+s()*.2:.5+s()*.12);f.push([Math.cos(h)*b,t-(y?.35+s()*.25:.1)*n*.5,Math.sin(h)*b,y])}for(let d=0;d<a;d++){let h=f[d],y=f[(d+1)%a];r.push(0,t+n,0,y[0],y[1],y[2],h[0],h[1],h[2]),p.push(v.r,v.g,v.b);let b=h[3]?x:v,M=y[3]?x:v;p.push(M.r,M.g,M.b,b.r,b.g,b.b),r.push(0,t+n*.15,0,h[0],h[1],h[2],y[0],y[1],y[2]),p.push(.12,.14,.11,.2,.24,.18,.2,.24,.18)}let g=new Qe;return g.setAttribute("position",new te(r,3)),g.setAttribute("color",new te(p,3)),g}function Uo(e,n){let t=new X(n),a=e.attributes.position.count,s=new Float32Array(a*3);for(let r=0;r<a;r++)s[r*3]=t.r,s[r*3+1]=t.g,s[r*3+2]=t.b;e.setAttribute("color",new te(s,3))}function Oo(){let e=new N,n=[{z:-900,w:3600,h:110,base:2503469,seed:9,snow:999,rows:50}];for(let t of n){let a=new fe(t.w,900,240,t.rows);a.rotateX(-Math.PI/2);let s=a.attributes.position,r=new Float32Array(s.count*3),p=new X(t.base),x=new X(15987182),v=new X(7170662),f=new X;for(let d=0;d<s.count;d++){let h=s.getX(d),y=s.getZ(d),b=Te((450-y)/900),M=(go(h*.0026,t.seed)*.7+go(h*.007+4,t.seed+1)*.3)*t.h*Math.pow(b,.7);M+=Pe(h*.02+y*.01+t.seed)*18*b,M*=.35+.65*Te(Math.abs(h)/900),s.setY(d,M),f.copy(p),M>t.snow?f.lerp(x,Te((M-t.snow)/60)):M>t.snow*.7&&f.lerp(v,(M-t.snow*.7)/(t.snow*.3)),r[d*3]=f.r,r[d*3+1]=f.g,r[d*3+2]=f.b}a.setAttribute("color",new te(r,3)),a.computeVertexNormals();let g=new u(a,new G({vertexColors:!0,roughness:1,flatShading:!0}));g.position.z=t.z,e.add(g)}return e}function Ce(e,n){let t=document.createElement("canvas");return t.width=e,t.height=n,t}function nt(e){let n=e*9973%2147483647||1;return()=>(n=n*16807%2147483647,n/2147483647)}function mo(e){let n=Math.sin(e*127.1)*43758.5453;return n-Math.floor(n)}function Pe(e){let n=Math.floor(e),t=e-n,a=t*t*(3-2*t);return(mo(n)*(1-a)+mo(n+1)*a)*2-1}function go(e,n){let t=0,a=.55,s=1;for(let r=0;r<5;r++)t+=a*(1-Math.abs(Pe(e*s+n*13.1+r*7.7))),s*=2.1,a*=.5;return Math.pow(t,2.2)}function Ne(e,n,t,a){let s=Math.ceil(e/t)+2,r=Math.ceil(n/t)+2,p=new Float32Array(s*r);for(let x=0;x<p.length;x++)p[x]=a();return(x,v)=>{let f=x/t,g=v/t,d=Math.floor(f),h=Math.floor(g),y=f-d,b=g-h,M=y*y*(3-2*y),P=b*b*(3-2*b),I=p[h%r*s+d%s],F=p[h%r*s+(d+1)%s],V=p[(h+1)%r*s+d%s],L=p[(h+1)%r*s+(d+1)%s];return(I*(1-M)+F*M)*(1-P)+(V*(1-M)+L*M)*P}}function No(){let t=Ce(512,512),a=t.getContext("2d"),s=a.createImageData(512,512),r=s.data,p=nt(21),x=Ne(512,512,48,p),v=Ne(512,512,9,p),f=Ne(512,512,3,p);for(let d=0;d<512;d++)for(let h=0;h<512;h++){let y=h/512*14-7,b=2.6+(x(h,d)-.5)*1.2,M=Te((b-Math.abs(y))/.6),P=Math.exp(-Math.pow((Math.abs(y)-.55)/.22,2)),I=v(h,d)*.6+f(h,d)*.4,F=p(),V=150+I*44-P*30,L=128+I*38-P*26,de=98+I*30-P*20;F>.985?(V+=50,L+=46,de+=40):F<.02&&(V-=40,L-=36,de-=30);let pe=96+I*50,z=92+I*44,at=56+I*26,U=M;r[(d*512+h)*4]=V*U+pe*(1-U),r[(d*512+h)*4+1]=L*U+z*(1-U),r[(d*512+h)*4+2]=de*U+at*(1-U),r[(d*512+h)*4+3]=255}a.putImageData(s,0,0);let g=new he(t);return g.colorSpace=ee,g.wrapS=g.wrapT=ye,g.anisotropy=8,g}function _o(){let n=Ce(256,256),t=n.getContext("2d"),a=t.createImageData(256,256),s=a.data,r=nt(4),p=Ne(256,256,32,r),x=Ne(256,256,6,r);for(let f=0;f<256*256;f++){let g=f%256,d=f/256|0,h=p(g,d)*.6+x(g,d)*.4;s[f*4]=70+h*62,s[f*4+1]=70+h*52,s[f*4+2]=42+h*30,s[f*4+3]=255}t.putImageData(a,0,0);let v=new he(n);return v.colorSpace=ee,v.wrapS=v.wrapT=ye,v.anisotropy=8,v}function jo(){let e=Ce(64,128),n=e.getContext("2d");n.fillStyle="#3a3a3a",n.fillRect(0,0,64,128),n.fillStyle="#1a1a1a";for(let a=0;a<128;a+=8)for(let s=a/8%2?4:0;s<64;s+=8)n.fillRect(s,a,4,4);let t=new he(e);return t.wrapS=t.wrapT=ye,t.repeat.set(3,4),t.colorSpace=ee,t}function Ho(){let e=Ce(128,128),n=e.getContext("2d");n.fillStyle="#2a2b2e",n.fillRect(0,0,128,128),n.fillStyle="rgba(255,255,255,0.05)";for(let a=0;a<128;a+=3)n.fillRect(0,a,128,1);let t=new he(e);return t.wrapS=t.wrapT=ye,t.repeat.set(4,4),t.colorSpace=ee,t}function qo(){let e=Ce(128,128),n=e.getContext("2d");n.fillStyle="#9aa0a6",n.fillRect(0,0,128,128),n.fillStyle="rgba(0,0,0,0.08)";for(let a=0;a<128;a+=2)n.fillRect(0,a,128,1);for(let a=0;a<128;a+=2)n.fillRect(a,0,1,128);let t=new he(e);return t.wrapS=t.wrapT=ye,t.repeat.set(6,6),t.colorSpace=ee,t}var le='"Inter", "Helvetica Neue", Arial, system-ui, sans-serif';function Xo(e,n,t,a,s){let r=n.width,p=n.height,x=e.createLinearGradient(0,0,0,p);x.addColorStop(0,"#0d1114"),x.addColorStop(1,"#05070a"),e.fillStyle=x,e.fillRect(0,0,r,p);let v=34,f=88,g=9,d=30,h=40;e.font="600 22px "+le,e.textAlign="center",e.textBaseline="top";for(let y=0;y<6;y++){let b=a>y+.15,M=y===5;e.fillStyle=b?M?"#ff2b3a":y>=4?"#ffb02e":"#ff7a1a":"rgba(255,255,255,0.09)",Zo(e,v+y*(f+g),d,f,h,7),e.fill(),e.fillStyle="rgba(235,240,243,0.6)",e.fillText(y<5?String(y+1):"MAX",v+y*(f+g)+f/2,d+h+8)}e.fillStyle="#f3f5f6",e.textAlign="center",e.textBaseline="alphabetic",e.font="800 120px "+le,e.fillText(t.big||"\u2013",r/2,248),e.fillStyle=t.level>5?"#ff6a4a":"#ff8a2a",e.font="700 30px "+le,e.fillText(String(t.word||"IDLE").toUpperCase(),r/2,296),e.textAlign="left",e.fillStyle="#f3f5f6",e.font="700 64px "+le,e.fillText(String(s),36,240),e.fillStyle="rgba(235,240,243,0.55)",e.font="600 22px "+le,e.fillText("km/h",38,272),e.textAlign="right",e.fillStyle="#f3f5f6",e.font="700 64px "+le,e.fillText(t.level?String(Math.min(6,t.level)):"N",r-36,240),e.fillStyle="rgba(235,240,243,0.55)",e.font="600 22px "+le,e.fillText("gear",r-38,272),e.textAlign="center",e.fillStyle="rgba(235,240,243,0.45)",e.font="600 20px "+le,e.fillText("YOUR RATING",r/2,p-18)}function Zo(e,n,t,a,s,r){e.beginPath(),e.moveTo(n+r,t),e.arcTo(n+a,t,n+a,t+s,r),e.arcTo(n+a,t+s,n,t+s,r),e.arcTo(n,t+s,n,t,r),e.arcTo(n,t,n+a,t,r),e.closePath()}function Te(e){return e<0?0:e>1?1:e}function Ko(e){return 1+(1.2+1)*Math.pow(e-1,3)+1.2*Math.pow(e-1,2)}function Yo(e){return e*e*e}export{c0 as mountRide};
