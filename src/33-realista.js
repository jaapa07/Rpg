// ===== Visual realista: texturas fotográficas (Poly Haven, CC0), folhagem recortada, grama densa,
// água com profundidade, céu com dia/noite e chuva, e pós-processamento (oclusão, brilho, cor de cinema) =====
const TEX = { grama: 0, terra: 1, rocha: 2, areia: 3, neve: 4, calcada: 5, folhas: 6, laje: 7, casca: 8, tabua: 9, telha: 10, reboco: 11 };
const Real = {
  U: { // uniforms compartilhados por todos os materiais
    tC: { value: null }, tN: { value: null }, tF: { value: null }, mean: { value: Array.from({ length: 12 }, () => new THREE.Vector3(0.3, 0.3, 0.3)) },
    time: { value: 0 }, wet: { value: 0 }, snow: { value: 0 }, top: { value: new THREE.Color('#5a9ae0') }, hor: { value: new THREE.Color('#cfe4f4') },
    sunC: { value: new THREE.Color(1, 1, 1) }, sunD: { value: new THREE.Vector3(0.4, 0.8, 0.3) }, hero: { value: new THREE.Vector3(0, 0, -20) }, day: { value: 1 },
  },
  mats: {}, geos: {}, ready: null, rain: 0, rainT: 90, rainOn: false,
  // 2 = Alta (tudo) · 1 = Média (menos leituras de textura) · 0 = Baixa (o mínimo)
  nv() { const q = this.q(); return q === 'baixa' ? 0 : q === 'media' ? 1 : 2; },
  q() { return typeof TouchUI !== 'undefined' && TouchUI.quality ? TouchUI.quality : 'alta'; },
};
// ---------------- trechos de shader ----------------
const RL_NOISE = `
float h21(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm2(vec2 p){ return vn(p)*.5+vn(p*2.03+7.1)*.25+vn(p*4.1+3.7)*.15+vn(p*8.3)*.1; }
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vn3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 e=vec2(0,1);
 return mix(mix(mix(h31(i),h31(i+e.yxx),f.x),mix(h31(i+e.xyx),h31(i+e.yyx),f.x),f.y),mix(mix(h31(i+e.xxy),h31(i+e.yxy),f.x),mix(h31(i+e.xyy),h31(i+e.yyy),f.x),f.y),f.z); }
`;
const RL_TEX = `
uniform mediump sampler2DArray tC; uniform mediump sampler2DArray tN; uniform vec3 mean[12];
vec3 rel(vec2 uv,float l){ return texture(tC,vec3(uv,l)).rgb/max(mean[int(l+.5)],vec3(.02)); }
vec2 nrm(vec2 uv,float l){ return texture(tN,vec3(uv,l)).xy*2.-1.; }
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
vec3 tom(vec3 c,float s){ return mix(vec3(lum(c)),c,s); }
`;
// some um recorte pontilhado no que fica entre a câmera e o herói (copa de árvore, telhado)
const RL_HOLE = `
 { float hz=-hero.z, vz=vViewPosition.z; vec2 a=vViewPosition.xy/vz, b=-hero.xy/hero.z; b=vec2(-hero.x,-hero.y)/hz;
   float r=length(a-b)*hz; if(vz<hz-1.3&&vz>1.){ float k=1.-smoothstep(1.1,2.3,r); vec2 p=gl_FragCoord.xy; float d=fract(52.9829189*fract(dot(floor(p),vec2(.06711056,.00583715)))); if(d<k*.86) discard; } }
`;
const RL_VS = (extra) => `varying vec3 vW; varying vec3 vWN; varying vec3 vO; varying vec3 vON;\n${extra || ''}\n`;
const RL_VE = `
 { vec4 rw=vec4(transformed,1.0); vec3 rn=normal; vO=position; vON=normal;
 #ifdef USE_INSTANCING
  rw=instanceMatrix*rw; rn=mat3(instanceMatrix)*rn;
 #endif
  vW=(modelMatrix*rw).xyz; vWN=normalize(mat3(modelMatrix)*rn); }
`;
function rlUniforms(sh, extra) { for (const k in Real.U) sh.uniforms[k] = Real.U[k]; Object.assign(sh.uniforms, extra || {}); }
function rlPatch(mat, key, fn, extra) {
  mat.userData.real = true; mat.onBeforeCompile = (sh) => { rlUniforms(sh, extra); fn(sh); }; mat.customProgramCacheKey = () => 'rl_' + key; return mat;
}
// o vento passa a somar com o shader realista em vez de substituí-lo
{
  const _w = windify;
  windify = function (mat, base, k, key, outline) {
    const prev = mat.userData.real ? mat.onBeforeCompile : null, pk = prev ? mat.customProgramCacheKey() : '';
    _w(mat, base, k, key, outline);
    if (prev) { const wnd = mat.onBeforeCompile, wk = mat.customProgramCacheKey; mat.onBeforeCompile = (sh, r) => { prev(sh, r); wnd(sh, r); }; mat.customProgramCacheKey = () => pk + wk(); }
    return mat;
  };
}
// ---------------- material dos objetos e personagens ----------------
// aMat: 1–11 = camada fotográfica · 20 tecido · 21 metal · 22 cristal · 23 pele de monstro · 24 pele · 25 cabelo · 26 couro
const RL_ROLE = {
  rock: 2, rock2: 2, stone: 2, stone2: 2, pillar: 2, pillar2: 2, chim: 2, ore: 21, wood: 8, wood2: 8, dead: 8, palm: 8, bark: 8, roof: 10, roof2: 10, wall: 11, door: 9, ring: 9,
  leaf: 6, leaf2: 6, leaf3: 6, snow: 4, cloth: 20, cloth2: 20, tent: 20, tent2: 20, rope: 20, metal: 21, gold: 21, crystal: 22, crystal2: 22, water: 22, cap: 23, stem: 23, cactus: 23, coral: 23,
};
const RL_HERO = { body: 20, trim: 20, legs: 20, scarf: 20, cape: 20, apron: 20, capeEq: 20, boots: 26, grip: 26, armor: 21, weapon: 21, metal: 21, gold: 21, shield: 21, wood: 9, skin: 24, blush: 24, hair: 25, beard: 25, couro: 26, forro: 20, prata: 21, ouro: 21, pano2: 20, pelo: 27, fio: 20 };
const RL_WEAP = { w_arco: 9, w_instrumento: 9, w_chicote: 26, w_livro: 26, w_cajado: 22 };
// cobertura do corpo de cada monstro: 27 pelo · 28 escamas · 29 casca lisa · 30 gosma · 2 pedra · 8 madeira
const RL_MOB = {}; for (const [c, l] of [[27, 'bunny beast cat boar deer bear monkey yeti bat moth bird bee penguin'], [28, 'lizard dragon snake fish'], [29, 'bug crab scorpion spider worm turtle frog octopus snail'], [30, 'blob jelly'], [2, 'golem gargoyle elemental'], [8, 'stump']]) for (const n of l.split(' ')) RL_MOB['mob_' + n] = c;
const RL_MROLE = { olho: 30, iris: 30, pupila: 30, nariz: 30, boca: 23, tongue: 30, dente: 23, osso: 23, bone: 23, chifre: 29, garra: 29, couro: 26, couro2: 26, cloth: 20, ferro: 21, steel: 21, gold: 21, metal: 21, musgo: 6, leaf: 23, palha: 25, pele: 23, membrana: 23, corda: 20, wood: 9, tecido: 20, tecido2: 20, casca: 8, cristal: 22, pena: 27 }; // peças que não seguem a cobertura do corpo
const RL_BUILT = /house|stall|barrels|bench|fence|sign|well|tent|windmill|blades|chest|bau/;
if (REAL) {
  const _geo = M3D.geometry;
  M3D.geometry = function (name, partList, colors) {
    const g = _geo.apply(this, arguments); if (g.attributes.aMat) return g;
    const D = this.def(name), hero = name === 'hero', mob = name.startsWith('mob_'), built = RL_BUILT.test(name);
    const code = D.d.roles.map(([r]) => hero ? RL_HERO[r] || 0 : mob ? RL_MROLE[r] || (M3D.GLOW[r] || r === 'brilho' || r === 'white' || r === 'dark' || r === 'eye' ? 0 : r === 'gold' || r === 'metal' || r === 'steel' ? 21 : /^c[12]/.test(r) ? RL_MOB[name] || 23 : r === 'cloth' ? 20 : r === 'wood' ? 9 : 23) : (built && (r === 'wood' || r === 'wood2') ? 9 : built && r.startsWith('stone') ? 5 : RL_ROLE[r] || (M3D.GLOW[r] || r === 'white' || r === 'spot' ? 0 : r === 'moss' ? 6 : 23)));
    const a = new Float32Array(g.attributes.position.count); let o = 0;
    for (const p of partList.filter((q) => D.parts[q])) { const P = D.parts[p]; const wr = hero ? D.roleIdx.weapon : -1, wm = RL_WEAP[p] || 21; for (let i = 0; i < P.n; i++) a[o + i] = P.role[i] === wr ? wm : code[P.role[i]]; o += P.n; }
    g.setAttribute('aMat', new THREE.BufferAttribute(a, 1)); return g;
  };
}
function rlSolid(opts = {}, hole = false, layer = -1) {
  const N = Real.nv(), m = N > 1 ? new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.9, metalness: 0 }, opts)) : new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, opts));
  return rlPatch(m, 'solid' + (hole ? 1 : 0) + '_' + layer + 'n' + N, (sh) => {
    sh.vertexShader = RL_VS('attribute float aMat; flat varying float vM;') + sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n' + (layer < 0 ? 'vM=aMat;' + RL_VE : `vM=${layer}.;` + RL_VE + 'vO=vW; vON=vWN;'));
    sh.fragmentShader = RL_VS('flat varying float vM; uniform float wet,snow,day; uniform vec3 top,hor,sunC,hero,sunD;') + RL_NOISE + RL_TEX + sh.fragmentShader
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + (hole ? RL_HOLE : ''))
      .replace('#include <color_fragment>', `#include <color_fragment>
        float mk=vM; bool foto=mk>.5&&mk<11.5; vec3 tw=pow(abs(normalize(vON)),vec3(4.)); tw/=tw.x+tw.y+tw.z;
        float L=clamp(mk,0.,11.); float esc=mk==8.?.9:mk==10.?.62:mk==9.?.7:mk==11.?.4:mk==6.?1.3:.55; vec3 op=vO*esc;
${N > 1 ? `vec3 tt=rel(op.zy,L)*tw.x+rel(op.xz,L)*tw.y+rel(op.xy,L)*tw.z;
        vec2 nx=nrm(op.zy,L),ny=nrm(op.xz,L),nz=nrm(op.xy,L);
        vec3 bump=vec3(0.,nx.y,nx.x)*tw.x+vec3(ny.x,0.,ny.y)*tw.y+vec3(nz.x,nz.y,0.)*tw.z;` : `vec3 bump=vec3(0.), tt=vec3(1.); if(foto) tt=rel(tw.y>.5?op.xz:tw.x>tw.z?op.zy:op.xy,L);`}
        float gr=1.; float rug=.9; float met=0.; float hb=0.;
        if(foto){ diffuseColor.rgb=tom(diffuseColor.rgb,.95)*1.08*mix(vec3(1.),tt,mk==11.?.7:.95)*(mk==11.?.72:mk==4.?.85:.55); }
        else { bump=vec3(0.); float f1=${N ? 'vn3(vO*7.)' : '.5'}, f2=${N > 1 ? 'vn3(vO*23.)' : 'f1'};
          if(mk>19.5){ diffuseColor.rgb=tom(diffuseColor.rgb,mk==24.?.66:mk==25.?.80:.94)*(mk==24.?.84:mk==20.?.62:.68);
            if(mk==20.){ float tr=sin(vO.y*620.)*sin((vO.x+vO.z)*620.); tr*=1.-smoothstep(.35,1.2,fwidth(vO.y)*620.+fwidth(vO.x+vO.z)*620.); gr=.80+.30*f1+.10*f2+.13*tr; rug=.95; hb=.004*f1+.0022*tr; }
            else if(mk==21.){ met=1.; rug=.32+.2*f2; gr=.9+.15*f1; }
            else if(mk==22.){ rug=.12; gr=1.35; }
            else if(mk==23.){ gr=.58+.44*f1+.28*f2; rug=.72; hb=.012*f2; }
            else if(mk==27.){ vec3 fp=vO${N > 1 ? '+(vn3(vO*5.)-.5)*.12' : ''}; float s=${N ? 'vn3(fp*vec3(58.,13.,58.))' : '.5'}, s2=${N > 1 ? 'vn3(fp*vec3(120.,30.,120.))' : 's'}; gr=.48+.62*s+.30*s2; rug=.95; hb=.010*s+.003*s2; }
            else if(mk==28.){ vec2 su=(tw.y>.5?vO.xz:tw.x>.5?vO.zy:vO.xy)*vec2(27.,33.); su.x+=.5*mod(floor(su.y),2.); vec2 sf=fract(su); float d1=length(vec2(sf.x-.5,sf.y-1.)*vec2(1.,.62)), d2=length(vec2(fract(su.x+.5)-.5,sf.y-0.)*vec2(1.,.62)); float s=d1<.60?1.-.75*smoothstep(.34,.60,d1):.95-.5*smoothstep(.0,.5,d2); gr=.62+.30*s+.30*f1; rug=.42; hb=.0022*s; }
            else if(mk==29.){ gr=.64+.44*f1+.16*f2; rug=.30; hb=.004*f2; }
            else if(mk==30.){ gr=.95+.30*f1; rug=.10; }
            else if(mk==24.){ diffuseColor.rgb*=vec3(1.04,.78,.63); gr=.96+.08*f1; rug=.58; }
            else if(mk==25.){ float s=${N ? 'vn3(vec3(vO.x*46.,vO.y*7.,vO.z*46.))' : '.55'}; gr=.66+.6*s; rug=.5; hb=.006*s; }
            else { gr=.72+.4*f2; rug=.6; hb=.004*f2; } }
          diffuseColor.rgb*=gr; }
        float cima=smoothstep(.45,.85,vWN.y${N ? '+(vn(vW.xz*3.)-.5)*.35' : ''});
        if(foto) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.83,.9),cima*snow);
        diffuseColor.rgb*=mix(1.,.72,wet*.8*step(.5,mk));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(rug,rug*.45,wet*.7);')
      .replace('#include <normal_fragment_maps>', N < 2 ? '#include <normal_fragment_maps>' : `#include <normal_fragment_maps>
        if(foto){ mat3 nm=mat3(viewMatrix); normal=normalize(normal+nm*(bump*.75)); }
        else if(hb>0.){ vec3 sX=dFdx(vViewPosition),sY=dFdy(vViewPosition),R1=cross(sY,normal),R2=cross(normal,sX); float de=dot(sX,R1),fd=clamp(1.3-length(fwidth(vO))*22.,0.,1.); float lm=length(fwidth(vO))*.55; normal=normalize(abs(de)*normal+sign(de)*fd*(clamp(dFdx(hb),-lm,lm)*R1+clamp(dFdy(hb),-lm,lm)*R2)); }`)
      .replace('#include <output_fragment>', `
        { vec3 V=normalize(vViewPosition); vec3 Rv=reflect(-V,normal); float ry=dot(Rv,(viewMatrix*vec4(0.,1.,0.,0.)).xyz);
          vec3 ceu=mix(hor*.22,mix(hor,top,smoothstep(.1,.8,ry)),smoothstep(-.15,.12,ry));
          float fr=pow(1.-clamp(dot(normal,V),0.,1.),4.);
          if(met>.5) outgoingLight=outgoingLight*.55+diffuseColor.rgb*ceu*1.35+sunC*.10*pow(max(dot(Rv,(viewMatrix*vec4(sunD,0.)).xyz),0.),24.);
          else if(vM==27.) outgoingLight+=diffuseColor.rgb*(sunC*.22+ceu*.5)*pow(1.-clamp(dot(normal,V),0.,1.),2.);
          else if(vM>19.5) outgoingLight+=ceu*fr*(vM==22.||vM==30.?.7:vM==29.?.5:.22)+(vM==30.?diffuseColor.rgb*sunC*.10:vec3(0.));
          else outgoingLight+=ceu*fr*wet*.3; }
        #include <output_fragment>`);
  });
}
if (REAL) {
  // peças simples (fonte, pontes, placas...): escolhe pedra, madeira ou metal pela cor
  const _lam = lam; Real.lamC = {};
  lam = function (color, opts = {}) {
    if (opts.emissive || opts.transparent || opts.map) return _lam(color, opts); const k = color + JSON.stringify(opts); if (Real.lamC[k]) return Real.lamC[k];
    const h = { h: 0, s: 0, l: 0 }, c = new THREE.Color(color); c.getHSL(h, THREE.SRGBColorSpace); const y = h.h * 360;
    const L = h.s < 0.2 || (y > 200 && y < 270 && h.s < 0.34) ? (h.l < 0.36 ? 21 : 2) : y > 12 && y < 48 && h.l < 0.62 && h.s < 0.75 ? 9 : y > 170 && y < 215 && h.l > 0.6 ? 22 : 20;
    const m = rlSolid(Object.assign({ color: c, vertexColors: false, flatShading: true }, opts), true, L); m.dispose = () => { }; return (Real.lamC[k] = m);
  };
  M3D.toon = function (opts) { return rlSolid(opts, false); };
  M3D.propMat = function () { if (!this._pm) { this._pm = rlSolid({}, true); this._pm.dispose = () => { }; } return this._pm; };
  M3D.coverMat = function () { if (!this._cm) { this._cm = rlSolid({ side: THREE.DoubleSide }); windify(this._cm, 0.03, 0.25, 'cover', false); this._cm.userData.noShadow = true; this._cm.dispose = () => { }; } return this._cm; };
  M3D.windMat = function (kind) {
    this._wm = this._wm || {}; if (this._wm[kind]) return this._wm[kind];
    const W = WIND_KIND[kind], m = rlSolid({}, true); windify(m, W.base, W.k, kind, false); m.userData.depth = windDepth(W.base, W.k, kind); m.dispose = () => { };
    return (this._wm[kind] = m);
  };
  const _inst = M3D.instance;
  M3D.instance = function (n, p, c, o = {}) { const r = _inst.call(this, n, p, c, Object.assign({}, o, { outline: 0 })); r.mesh.receiveShadow = !GFX_LOW; return r; };
}
// ---------------- folhagem recortada (árvores, arbustos, samambaias, grama) ----------------
const RL_FA = 'float fa=ftx.g; { vec2 dd=fwidth(vUF)*1024.; float lod=max(0.,log2(max(dd.x,dd.y))); fa*=1.+lod*.28; } if(fa<.45) discard;';
function rlLeafMat(kind) { // 'arvore' | 'moita' | 'grama'
  if (Real.mats[kind]) return Real.mats[kind];
  const W = kind === 'arvore' ? [0.8, 0.011] : kind === 'moita' ? [0.1, 0.07] : [0.02, 0.32];
  const m = new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide });
  rlPatch(m, 'folha' + (kind === 'grama' ? 'g' : kind === 'lamina' ? 'l' : ''), (sh) => {
    sh.vertexShader = RL_VS('attribute vec2 aUF; attribute float aAO; varying vec2 vUF; varying float vAO;') + sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvUF=aUF; vAO=aAO;' + RL_VE);
    sh.fragmentShader = RL_VS('varying vec2 vUF; varying float vAO; uniform sampler2D tF; uniform float wet,snow; uniform vec3 hero,sunC,sunD;') + RL_NOISE + sh.fragmentShader
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + (kind === 'lamina' ? 'vec4 ftx=vec4(.20+.42*vUF.y,1.,vUF.x,1.);' : 'vec4 ftx=texture2D(tF,vUF);' + RL_FA + (kind === 'grama' ? '' : RL_HOLE + ' { float nz=vViewPosition.z/max(-hero.z,1.); float k=1.-smoothstep(.30,.62,nz); if(-hero.z>4.&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<k*1.05) discard; }')))
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 c=diffuseColor.rgb; float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.); float rosa=smoothstep(-.02,.12,c.r-c.g);
          c*=pow(ftx.r*1.75,1.5); c*=mix(mix(vec3(.82,.98,.8),vec3(1.20,1.08,.66),ftx.b),mix(vec3(1.02,.86,.94),vec3(1.12,1.,1.),ftx.b),rosa); c*=.80+.4*vn(vW.xz*.35);
          c*=vAO*${kind === 'grama' ? '.40' : kind === 'lamina' ? '.50' : '.50'}; ${kind === 'grama' || kind === 'lamina' ? '' : 'c=mix(c,vec3(.8,.85,.92)*(.5+.5*ftx.r),snow*smoothstep(.15,.7,vWN.y)*.85*smoothstep(.35,.8,vAO));'}
          diffuseColor.rgb=c*mix(1.,.78,wet); }`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 geometryNormal=normal;')
      .replace('#include <output_fragment>', `{ vec3 V=normalize(vViewPosition); float t=pow(max(dot(-V,(viewMatrix*vec4(sunD,0.)).xyz),0.),3.); outgoingLight+=diffuseColor.rgb*sunC*(t*.35+.05); }
        #include <output_fragment>`);
  });
  windify(m, W[0], W[1], kind, false);
  const dm = rlPatch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), 'folhad', (sh) => {
    sh.vertexShader = 'attribute vec2 aUF; varying vec2 vUF;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvUF=aUF;');
    sh.fragmentShader = 'varying vec2 vUF; uniform sampler2D tF;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'vec4 ftx=texture2D(tF,vUF); if(ftx.g<.4) discard;');
  });
  windify(dm, W[0], W[1], kind + '_d', false);
  m.userData.depth = dm; if (kind !== 'arvore') m.userData.noShadow = kind === 'grama' || kind === 'lamina'; m.dispose = dm.dispose = () => { };
  return (Real.mats[kind] = m);
}
const CELL = { folha: [0, 0.5], pinho: [0.5, 0.5], palma: [0, 0], capim: [0.5, 0] };
class LeafGeo {
  constructor() { this.p = []; this.n = []; this.u = []; this.a = []; this.i = []; }
  vert(p, n, u, v, cell, ao) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); const c = CELL[cell]; this.u.push(c[0] + 0.004 + u * 0.492, c[1] + 0.004 + v * 0.492); this.a.push(ao); return this.p.length / 3 - 1; }
  // cartão: centro c, eixos X e Y (meias medidas), normal de iluminação n
  card(c, X, Y, n, cell, ao0, ao1) {
    const P = (a, b) => c.clone().addScaledVector(X, a).addScaledVector(Y, b);
    const a = this.vert(P(-1, -1), n, 0, 0, cell, ao0), b = this.vert(P(1, -1), n, 1, 0, cell, ao0), d = this.vert(P(1, 1), n, 1, 1, cell, ao1), e = this.vert(P(-1, 1), n, 0, 1, cell, ao1);
    this.i.push(a, b, d, a, d, e);
  }
  // tira curva (folha de palmeira, samambaia, galho de pinheiro): pontos ao longo do comprimento
  strip(pts, side, w, cell, n, ao0, ao1) {
    let pa = -1, pb = -1; const N = pts.length - 1;
    pts.forEach((p, k) => { const t = k / N, a = this.vert(p.clone().addScaledVector(side, -w), n, 0, t, cell, lerp(ao0, ao1, t)), b = this.vert(p.clone().addScaledVector(side, w), n, 1, t, cell, lerp(ao0, ao1, t)); if (k) this.i.push(pa, pb, b, pa, b, a); pa = a; pb = b; });
  }
  build() { const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('aUF', F(this.u, 2)); g.setAttribute('aAO', F(this.a, 1)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
class WoodGeo {
  constructor() { this.p = []; this.n = []; this.i = []; }
  tube(pts, r0, r1, seg = 7) {
    const base = this.p.length / 3, N = pts.length - 1, t = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
    pts.forEach((q, k) => {
      t.copy(pts[Math.min(N, k + 1)]).sub(pts[Math.max(0, k - 1)]).normalize(); a.set(0.13, 0.05, 1).cross(t).normalize(); b.copy(t).cross(a);
      const r = lerp(r0, r1, k / N) * (k === 0 && r0 > 0.1 ? 1.45 : 1);
      for (let s = 0; s < seg; s++) { const an = s / seg * TAU, c = Math.cos(an), d = Math.sin(an), nx = a.x * c + b.x * d, ny = a.y * c + b.y * d, nz = a.z * c + b.z * d; this.p.push(q.x + nx * r, q.y + ny * r, q.z + nz * r); this.n.push(nx, ny, nz); }
    });
    for (let k = 0; k < N; k++) for (let s = 0; s < seg; s++) { const A = base + k * seg + s, B = base + k * seg + (s + 1) % seg; this.i.push(A, B, A + seg, B, B + seg, A + seg); }
  }
  build() { const g = new THREE.BufferGeometry(), n = this.p.length / 3, F = (a, k) => new THREE.Float32BufferAttribute(a, k); g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('color', F(new Float32Array(n * 3).fill(1), 3)); g.setAttribute('aMat', F(new Float32Array(n).fill(8), 1)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const RL_TREE = {
  // h = tronco, cy = centro da copa, rx/ry = raios, n = cartões, sz = tamanho do cartão
  carvalho: { h: 2.3, cy: 3.1, rx: 1.45, ry: 1.15, n: 105, lob: 9, sz: 0.62, r: 0.2 },
  alta: { h: 3.1, cy: 3.9, rx: 1.25, ry: 1.65, n: 110, lob: 10, sz: 0.62, r: 0.19 },
  betula: { h: 3.0, cy: 3.5, rx: 0.9, ry: 1.45, n: 72, lob: 8, sz: 0.52, r: 0.11 },
  salgueiro: { h: 2.3, cy: 2.9, rx: 1.6, ry: 0.95, n: 80, lob: 8, sz: 0.6, r: 0.22, cai: 46 },
  acacia: { h: 2.6, cy: 3.1, rx: 1.9, ry: 0.42, n: 80, lob: 9, sz: 0.55, r: 0.16 },
};
function rlTree(kind, seed) {
  const k = kind + seed; if (Real.geos[k]) return Real.geos[k];
  const r = mulberry32(seed * 971 + kind.length * 37), W = new WoodGeo(), Lf = new LeafGeo(), up = V3(0, 1, 0), R = (a, b) => a + r() * (b - a);
  if (RL_TREE[kind]) {
    const T = RL_TREE[kind], top = V3(R(-0.25, 0.25), T.h, R(-0.25, 0.25)), C = V3(top.x, T.cy, top.z);
    const tr = [V3(0, -0.15, 0), V3(top.x * 0.1 + R(-0.05, 0.05), T.h * 0.35, top.z * 0.1), V3(top.x * 0.6, T.h * 0.72, top.z * 0.6), top]; W.tube(tr, T.r, T.r * 0.45, 8);
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + r(); W.tube([V3(Math.cos(a) * T.r * 0.4, 0.28, Math.sin(a) * T.r * 0.4), V3(Math.cos(a) * T.r * 2.3, -0.08, Math.sin(a) * T.r * 2.3)], T.r * 0.5, 0.03, 5); }
    const lobes = [];
    for (let i = 0; i < T.lob; i++) {
      const a = i * 2.4 + r() * 0.7, e = T.lob === 1 ? 0 : lerp(-0.55, 0.85, i / (T.lob - 1)), q = Math.sqrt(1 - e * e) * 0.62;
      const c = V3(C.x + Math.cos(a) * q * T.rx, C.y + e * T.ry * 0.72, C.z + Math.sin(a) * q * T.rx), s = tr[2].clone().lerp(top, r() * 0.9);
      lobes.push(c); W.tube([s, s.clone().lerp(c, 0.5).add(V3(0, -0.12, 0)), c], T.r * 0.36, 0.025, 5);
    }
    for (let i = 0; i < T.n; i++) {
      const lc = lobes[i % T.lob], d = V3(r() - 0.5, r() - 0.42, r() - 0.5).normalize(), lr = Math.min(T.rx, Math.max(T.ry, 0.7)) * 0.5;
      const p = lc.clone().addScaledVector(d, lr * R(0.45, 1)); if (p.y < T.cy - T.ry * 0.95) p.y = T.cy - T.ry * R(0.6, 0.95);
      const out = p.clone().sub(C); out.y *= T.rx / T.ry; const dist = Math.min(1, out.length() / T.rx); out.normalize();
      const n = out.clone().multiplyScalar(0.65).add(d.clone().multiplyScalar(0.35)).add(V3(0, 0.25, 0)).normalize();
      const face = d.clone().add(V3(R(-0.6, 0.6), R(0, 0.8), R(-0.6, 0.6))).normalize(), X = V3(0, 0, 0).crossVectors(up, face).normalize(), Y = V3(0, 0, 0).crossVectors(face, X), ro = r() * TAU, sz = T.sz * R(0.8, 1.2);
      const X2 = X.clone().multiplyScalar(Math.cos(ro)).addScaledVector(Y, Math.sin(ro)).multiplyScalar(sz), Y2 = Y.clone().multiplyScalar(Math.cos(ro)).addScaledVector(X, -Math.sin(ro)).multiplyScalar(sz);
      const ao = clamp(0.32 + 0.42 * dist + 0.38 * (p.y - (T.cy - T.ry)) / (2 * T.ry), 0.3, 1.1); Lf.card(p, X2, Y2, n, 'folha', ao, ao);
    }
    for (let i = 0; i < (T.cai || 0); i++) { const a = r() * TAU, q = R(0.7, 1.05) * T.rx, p = V3(C.x + Math.cos(a) * q, C.y - R(0.3, 1.0), C.z + Math.sin(a) * q); Lf.card(p, V3(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.34), V3(Math.cos(a) * 0.12, 0.8, Math.sin(a) * 0.12), V3(Math.cos(a), 0.5, Math.sin(a)).normalize(), 'folha', 0.5, 0.95); }
  } else if (kind === 'pinheiro') {
    const H = R(4.2, 5), base = 0.75; W.tube([V3(0, -0.15, 0), V3(0.03, H * 0.5, 0), V3(0, H, 0)], 0.17, 0.03, 7);
    const tiers = 13; for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1), y = lerp(base, H - 0.1, t), len = lerp(1.5, 0.28, t ** 0.85) * R(0.9, 1.1), n = Math.round(lerp(8, 4, t)), a0 = r() * TAU;
      for (let j = 0; j < n; j++) { const a = a0 + j / n * TAU + R(-0.15, 0.15), dx = Math.cos(a), dz = Math.sin(a), dr = R(0.22, 0.4); Lf.strip([V3(dx * 0.02, y + 0.1, dz * 0.02), V3(dx * len * 0.55, y - dr * len * 0.35, dz * len * 0.55), V3(dx * len, y - dr * len, dz * len)], V3(-dz, 0.1, dx), len * 0.42, 'pinho', V3(dx * 0.55, 0.8, dz * 0.55).normalize(), 0.32 + t * 0.15, 0.95); }
    }
    Lf.card(V3(0, H + 0.05, 0), V3(0.22, 0, 0), V3(0, 0.35, 0), up, 'pinho', 0.9, 1); Lf.card(V3(0, H + 0.05, 0), V3(0, 0, 0.22), V3(0, 0.35, 0), up, 'pinho', 0.9, 1);
  } else if (kind === 'palmeira') {
    const H = R(3.1, 3.9), bx = R(0.3, 0.9), a0 = r() * TAU, P = (t) => V3(Math.cos(a0) * bx * t * t, -0.15 + H * t, Math.sin(a0) * bx * t * t); W.tube([0, 0.2, 0.4, 0.6, 0.8, 1].map(P), 0.17, 0.09, 8);
    const c = P(1); for (let i = 0; i < 13; i++) { const a = i * 2.399 + r() * 0.3, dx = Math.cos(a), dz = Math.sin(a), len = R(1.7, 2.1), rise = i < 5 ? R(0.5, 0.85) : R(0.05, 0.4), fall = i < 5 ? 0.9 : 1.5; Lf.strip([0, 0.25, 0.5, 0.75, 1].map((t) => V3(c.x + dx * len * t * (1 - 0.15 * t), c.y + rise * t * len * 0.6 - fall * t * t * len * 0.45, c.z + dz * len * t * (1 - 0.15 * t))), V3(-dz, 0, dx), 0.42, 'palma', V3(dx * 0.4, 0.9, dz * 0.4).normalize(), 0.6, 1); }
  } else if (kind === 'arbusto') {
    for (let i = 0; i < 26; i++) { const d = V3(r() - 0.5, r() * 0.7, r() - 0.5).normalize(), p = V3(d.x * 0.5, 0.2 + d.y * 0.42, d.z * 0.5), X = V3(0, 0, 0).crossVectors(up, d.clone().add(V3(R(-.5, .5), 0.1, R(-.5, .5)))).normalize(), Y = V3(0, 0, 0).crossVectors(d, X).normalize(), s = R(0.34, 0.48); Lf.card(p, X.multiplyScalar(s), Y.multiplyScalar(-s), d.clone().add(V3(0, 0.4, 0)).normalize(), 'folha', 0.45 + d.y * 0.4, 0.75 + d.y * 0.35); }
  } else if (kind === 'samambaia') {
    for (let i = 0; i < 9; i++) { const a = i * 2.399, dx = Math.cos(a), dz = Math.sin(a), l = R(0.5, 0.75); Lf.strip([0, 0.35, 0.7, 1].map((t) => V3(dx * l * t, 0.02 + l * (0.95 * t - 0.8 * t * t), dz * l * t)), V3(-dz, 0, dx), 0.16, 'palma', V3(dx * 0.3, 0.95, dz * 0.3).normalize(), 0.45, 1); }
  } else if (kind === 'capim' || kind === 'junco') {
    const h = kind === 'junco' ? 0.62 : 0.21, w = kind === 'junco' ? 0.32 : 0.27;
    for (let i = 0; i < 3; i++) { const a = i * 1.047 + r() * 0.3, X = V3(Math.cos(a) * w, 0, Math.sin(a) * w); Lf.card(V3(R(-.06, .06), h * 0.94, R(-.06, .06)), X, V3(R(-.05, .05), h, R(-.05, .05)), V3(0, 1, 0), 'capim', 0.5, 1.2); }
  } else if (kind === 'seca') {
    const grow = (p, d, len, rad, dep) => { const m = p.clone().addScaledVector(d, len * 0.5).add(V3(R(-.1, .1), 0, R(-.1, .1)).multiplyScalar(len)), e = p.clone().addScaledVector(d, len); W.tube([p, m, e], rad, rad * 0.55, dep > 1 ? 7 : 4); if (dep <= 0) return; const n = dep > 1 ? 4 : 3; for (let i = 0; i < n; i++) { const q = i === 0 ? e : m.clone().lerp(e, r()); grow(q, d.clone().multiplyScalar(0.7).add(V3(R(-.9, .9), R(-0.1, 0.7), R(-.9, .9))).normalize(), len * R(0.45, 0.68), rad * 0.5, dep - 1); } };
    grow(V3(0, -0.15, 0), V3(R(-.12, .12), 1, R(-.12, .12)).normalize(), 1.9, 0.2, 3);
  }
  return (Real.geos[k] = { wood: W.p.length ? W.build() : null, leaf: Lf.p.length ? Lf.build() : null });
}
Real.plant = function (B, kind, seeds, o, y, s, ry, leaf, wood, mat = 'arvore', sy) {
  const g = rlTree(kind, 1 + Math.floor(frac(o.c * 37.7 + o.x * 0.37) * seeds));
  if (g.wood) B.add(g.wood, M3D.windMat('tree'), o.x, y, o.z, s, sy || s, s, ry, wood || '#8a7058');
  if (g.leaf) { // pequena variação de cor por planta
    const c = shade(leaf, (frac(o.x * 1.7 + o.z * 2.3) - 0.5) * 0.18); B.add(g.leaf, rlLeafMat(mat), o.x, y, o.z, s, sy || s, s, ry, c);
  }
  return true;
};
if (REAL) {
  const P = PROP3D, col = (o, l) => l[Math.floor(o.c * l.length)], G1 = ['#5ab84a', '#6cc85a', '#4aa84a', '#7ab04a'], G2 = ['#2f7a3a', '#3a8a42', '#28683a'];
  const h = (o, k) => frac(o.c * 7.31 + o.x * 0.071 + o.z * 0.113 + k), ACA = new Set(['savana', 'dourado', 'oasis', 'canion', 'estepe']);
  const fruit = (B, o, y, s, d) => { if (d.fruit && o.c > 0.6) for (let i = 0; i < 9; i++) { const a = i * 2.4, q = (0.9 + 0.35 * frac(i * 0.37)) * s; B.add(sharedGeo().sph, lam('#ffffff', { flatShading: false }), o.x + Math.cos(a) * q, y + (2.5 + 1.1 * frac(i * 0.61)) * s, o.z + Math.sin(a) * q, 0.075, 0.075, 0.075, 0, '#c8281e'); } };
  P.round = function (B, o, y, s, ry, d) {
    const l = col(o, d.leaf || G1), b = d.biome || '';
    if (ACA.has(b) && h(o, 1) < 0.65) return Real.plant(B, 'acacia', 2, o, y, s, ry, l, '#7a6450');
    if (SWAMPY.includes(b) && h(o, 2) < 0.4) return Real.plant(B, 'salgueiro', 2, o, y, s, ry, l);
    if (h(o, 3) < 0.22 && !PINKY.includes(b)) return Real.plant(B, 'betula', 2, o, y, s, ry, l, '#e4ded2');
    fruit(B, o, y, s, d); return Real.plant(B, 'carvalho', 3, o, y, s, ry, l, PINKY.includes(b) ? '#5a4640' : null);
  };
  P.tall = function (B, o, y, s, ry, d) { const l = col(o, d.leaf2 || d.leaf || G2), b = d.biome || ''; if (SWAMPY.includes(b) && h(o, 2) < 0.4) return Real.plant(B, 'salgueiro', 2, o, y, s * 1.05, ry, l); return Real.plant(B, h(o, 4) < 0.25 ? 'carvalho' : 'alta', 3, o, y, s, ry, l, '#6a5644'); };
  P.pine = function (B, o, y, s, ry, d) { return Real.plant(B, 'pinheiro', 3, o, y, s * 0.95, ry, col(o, d.pineC || ['#3a7a4a', '#2f6a42', '#4a8250']), '#6a5444'); };
  P.palm = function (B, o, y, s, ry) { return Real.plant(B, 'palmeira', 3, o, y, s, ry, o.c > 0.5 ? '#6aa040' : '#5a9a48', '#a08a6c'); };
  P.deadtree = function (B, o, y, s, ry, d) { return Real.plant(B, 'seca', 3, o, y, s, ry, '#000000', shade(d.deadC || '#6a5a50', 0.18)); };
  P.bush = function (B, o, y, s, ry, d) { return Real.plant(B, 'arbusto', 3, o, y, s * 1.05, ry, col(o, d.leaf || G1), null, 'moita'); };
  P.fern = function (B, o, y, s, ry, d) { return Real.plant(B, 'samambaia', 2, o, y, s, ry, (d.leaf2 || d.leaf || ['#3f9a42'])[0], null, 'moita'); };
  P.grass = () => true; // a grama densa cobre isso
  P.reeds = function (B, o, y, s, ry, d) { return Real.plant(B, 'junco', 2, o, y - 0.05, s, ry, shade(d.pal.grass || d.pal.g2, -0.05), null, 'grama', s * 1.25); };
}
// ---------------- terreno ----------------
const RL_BASE = { // [camada do chão, camada do caminho, tom do chão, tom do caminho]
  dunas: [3, 3], oasis: [3, 3], praia: [3, 3], recife: [3, 3], naufragios: [3, 3], arquipelago: [0, 3], canion: [2, 1], savana: [0, 1], bosque: [6, 1], selva: [6, 1], pantano: [6, 1], brejo: [6, 1], mangue: [6, 1], outonal: [6, 1], fungos: [6, 1],
  sal: [4, 1], celeste: [4, 5], vulcao: [2, 2], sombrio: [2, 1], petrificada: [2, 5], estelar: [2, 5], abissal: [3, 3], lunar: [0, 5], jardim: [0, 5], jade: [0, 5], town: [0, 5],
  toca: [2, 1], mina: [2, 1], cristal: [2, 2], fungica: [6, 2], magma: [2, 2], navio: [9, 9], piramide: [7, 7], abismo: [2, 7],
};
const RL_TOM = [0.23, 0.30, 0.36, 0.40, 0.60, 0.27, 0.30, 0.42, 0.36, 0.4];
function rlTerrainMat(base, path, plain) {
  const N = Real.nv(), m = N > 1 ? new THREE.MeshStandardMaterial({ vertexColors: !plain, roughness: 0.95 }) : new THREE.MeshLambertMaterial({ vertexColors: !plain }), lay = new THREE.Vector4(base, path, 2, 3);
  const toms = new THREE.Vector4(RL_TOM[base], RL_TOM[path], 0.36, 0.40);
  return rlPatch(m, 'chao' + N, (sh) => {
    sh.vertexShader = RL_VS('attribute vec3 aW; varying vec3 vAW;') + sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvAW=aW;' + RL_VE);
    sh.fragmentShader = RL_VS('varying vec3 vAW; uniform vec4 lay,toms; uniform float wet,snow,time; uniform vec3 top,hor;') + RL_NOISE + RL_TEX + sh.fragmentShader
      .replace('#include <color_fragment>', N < 2 ? `#include <color_fragment>
        vec3 N0=normalize(vWN); vec2 p=vW.xz; float mac=vn(p*.17); vec4 w=vec4(0.,vAW); w.z=max(w.z,smoothstep(.30,.55,1.-N0.y)); w.x=max(0.,1.-w.y-w.z-w.w);
        float el=lay.x==7.||lay.x==9.?.42:.34, ec=lay.y==5.?.30:lay.y==7.?.42:.34; vec3 r=vW*.27, an=abs(N0); vec2 ru=an.y>.6?r.xz:an.x>an.z?r.zy:r.xy;
        vec3 a0=vec3(1.),a1=a0,a2=a0,a3=a0; if(w.x>.01) a0=rel(p*el,lay.x); if(w.y>.01) a1=rel(p*ec,lay.y); if(w.z>.01) a2=rel(ru,lay.z); if(w.w>.01) a3=rel(p*.34,lay.w);
        diffuseColor.rgb=tom(diffuseColor.rgb,.88)*(a0*w.x*toms.x+a1*w.y*toms.y+a2*w.z*toms.z+a3*w.w*toms.w)*(.76+.48*mac); vec3 wn=N0; float poca=0.;
        ${N ? 'float dl=w.y>.5?lay.y:w.w>.5?lay.w:w.z>.5?lay.z:lay.x; vec2 gn=nrm(w.z>.5?ru:p*(w.y>.5?ec:el),dl); wn=normalize(N0+vec3(gn.x,0.,-gn.y)*.9);' : ''}
        diffuseColor.rgb*=mix(1.,.66,wet);` : `#include <color_fragment>
        vec3 N0=normalize(vWN); vec2 p=vW.xz; float mac=fbm2(p*.11); float esc=.34;
        vec4 w=vec4(0.,vAW); w.z=max(w.z,smoothstep(.30,.55,1.-N0.y)); w.x=max(0.,1.-w.y-w.z-w.w);
        mat2 rot=mat2(.8,.6,-.6,.8); vec2 q=rot*p*.151;
        float el=lay.x==7.||lay.x==9.?.42:esc, ec=lay.y==5.?.30:lay.y==7.?.42:esc;
        vec3 a0=rel(p*el,lay.x), a1=rel(p*ec,lay.y), a3=rel(p*esc,lay.w); float vari=smoothstep(.35,.65,vn(p*.23));
        if(lay.x!=7.&&lay.x!=9.) a0=mix(a0,rel(q*1.7,lay.x),vari); a0*=mix(vec3(1.),rel(q*.4,lay.x),.45);
        vec3 tb=pow(abs(N0),vec3(5.)); tb/=tb.x+tb.y+tb.z; vec3 r=vW*.27;
        vec3 a2=rel(r.zy,lay.z)*tb.x+rel(r.xz,lay.z)*tb.y+rel(r.xy,lay.z)*tb.z; a2*=mix(vec3(1.),rel(r.xz*.23+r.y*.2,lay.z),.5);
        vec4 hh=vec4(lum(a0),lum(a1),lum(a2),lum(a3)); w*=.55+hh*.45; w=max(w-(max(max(w.x,w.y),max(w.z,w.w))-.28),0.)*step(.004,w); w/=max(w.x+w.y+w.z+w.w,.0001);
        vec3 tex=a0*w.x*toms.x+a1*w.y*toms.y+a2*w.z*toms.z+a3*w.w*toms.w;
        diffuseColor.rgb=tom(diffuseColor.rgb,.88)*tex*(.78+.44*mac);
        vec2 gn=nrm(p*el,lay.x)*w.x+nrm(p*ec,lay.y)*w.y*1.25+nrm(p*esc,lay.w)*w.w; vec2 r1=nrm(r.zy,lay.z),r2=nrm(r.xz,lay.z),r3=nrm(r.xy,lay.z);
        vec3 rb=vec3(0.,r1.y,r1.x)*tb.x+vec3(r2.x,0.,-r2.y)*tb.y+vec3(r3.x,r3.y,0.)*tb.z;
        vec3 wn=normalize(N0+vec3(gn.x,0.,-gn.y)*.9+rb*w.z*1.1);
        float poca=wet*smoothstep(.56,.66,vn(p*.33)+.12*vn(p*2.1))*smoothstep(.93,.985,N0.y)*(1.-w.z); wn=normalize(mix(wn,vec3(0.,1.,0.),poca));
        diffuseColor.rgb*=mix(1.,.66,wet)*mix(1.,.55,poca);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.95,.6,wet),.08,poca);')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(wn,0.)).xyz);')
      .replace('#include <output_fragment>', `{ vec3 V=normalize(vViewPosition); float fr=pow(1.-clamp(dot(normal,V),0.,1.),4.); outgoingLight+=mix(hor,top,.35)*(poca*(.12+.8*fr)); }
        #include <output_fragment>`);
  }, { lay: { value: lay }, toms: { value: toms } });
}
// ---------------- água e lava ----------------
function rlWater(map, W, H, d) {
  const w = W + 1, h = H + 1, a = new Uint8Array(w * h * 4); // profundidade em cada ponto da grade
  for (let i = 0; i < w * h; i++) { a[i * 4] = clamp((map.waterLevel - map.hv[i] + 0.4) * 90, 0, 255); a[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(a, w, h, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  const U = { prof: { value: t }, tam: { value: new THREE.Vector2(w, h) } };
  if (d.lava) {
    const m = rlPatch(new THREE.MeshBasicMaterial({ color: '#ffffff' }), 'lava', (sh) => {
      sh.vertexShader = RL_VS() + sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>' + RL_VE.replace(/\bnormal\b/g, 'vec3(0.,0.,1.)'));
      sh.fragmentShader = RL_VS('uniform float time;') + RL_NOISE + sh.fragmentShader.replace('#include <color_fragment>', `
        vec2 p=vW.xz*.45; vec2 f=vec2(fbm2(p*.7+time*.03),fbm2(p*.7-time*.025+9.)); float n=fbm2(p*1.3+f*2.4+time*.02), r=abs(n-.5)*2.; float k=1.-smoothstep(.0,.42,r);
        float cr=smoothstep(.35,.75,fbm2(p*5.+f)); vec3 crosta=mix(vec3(.018,.010,.008),vec3(.07,.03,.02),cr);
        diffuseColor.rgb=mix(crosta,vec3(1.9,.33,.03),pow(k,2.2))+vec3(1.6,.9,.2)*pow(k,9.)*1.4;`);
    }); m.userData.tex = t; return m;
  }
  const N = Real.nv(), m = N > 1 ? new THREE.MeshStandardMaterial({ color: d.waterC || '#2f8fb0', transparent: true, roughness: 0.09, metalness: 0 }) : new THREE.MeshLambertMaterial({ color: d.waterC || '#2f8fb0', transparent: true });
  rlPatch(m, 'agua' + N, (sh) => {
    sh.vertexShader = RL_VS() + sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>' + RL_VE);
    sh.fragmentShader = RL_VS('uniform float time,wet,day; uniform sampler2D prof; uniform vec2 tam; uniform vec3 top,hor,sunC,sunD;') + RL_NOISE + `
      float onda(vec2 p){ return vn(p*.9+time*vec2(.35,.22))*.5+vn(p*2.1-time*vec2(.3,.45))*.28${N < 2 ? '; }' : '+' + `vn(p*4.7+time*vec2(.6,-.4))*.14+vn(p*10.+time*vec2(-.9,.7))*.05*(1.+wet*3.); }`}\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `
        vec2 p=vW.xz; vec2 uv=(p+.5)/tam; float dp=(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)?2.2:texture2D(prof,uv).r*255./90.-.4;
        float e=.07; float o0=onda(p); vec3 wn=normalize(vec3((o0-onda(p+vec2(e,0.)))*1.5,e*5.,(o0-onda(p+vec2(0.,e)))*1.5));
        vec3 raso=tomA(diffuseColor.rgb,1.08)*.72+vec3(.02,.05,.04), fundo=tomA(diffuseColor.rgb,1.1)*.20;
        float k=1.-exp(-max(dp,0.)*1.9); diffuseColor.rgb=mix(raso,fundo,k);
        float cau=${N ? 'pow(1.-abs(vn(p*2.3+time*.35)-vn(p*2.3+4.-time*.3)),9.)' : '0.'}; diffuseColor.rgb+=cau*.10*(1.-k)*day;
        vec2 tx=vec2(.6)/tam; vec2 gd=vec2(texture2D(prof,uv+vec2(tx.x,0.)).r-texture2D(prof,uv-vec2(tx.x,0.)).r,texture2D(prof,uv+vec2(0.,tx.y)).r-texture2D(prof,uv-vec2(0.,tx.y)).r)*2.36;
        float dist=max(dp,0.)/max(length(gd),.12); float borda=dist*.42+(o0-.5)*.16+.035*sin(time*1.1+vn(p*.4)*6.); float esp=(1.-smoothstep(.02,.13,borda))*smoothstep(.36,.62,vn(p*5.+time*.3)*.6+vn(p*13.-time*.4)*.4+.16);
        esp+=(1.-smoothstep(.0,.045,borda))*.4; esp=clamp(esp,0.,1.)*.62; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82),esp);
        diffuseColor.a=clamp(mix(.42,.95,k)+esp,0.,1.)*smoothstep(-.12,.02,dp);`)
      .replace('void main() {', 'vec3 tomA(vec3 c,float s){ return mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,s); }\nvoid main() {')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.09,.8,esp);')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(wn,0.)).xyz);')
      .replace('#include <output_fragment>', `{ vec3 Vw=normalize(cameraPosition-vW); vec3 n2=normalize(vec3(wn.x*.55,wn.y,wn.z*.55)); float fr=.03+.97*pow(1.-clamp(dot(Vw,n2),0.,1.),5.); vec3 R=reflect(-Vw,n2);
          float nuv=${N > 1 ? 'smoothstep(.5,.78,fbm2(R.xz/max(R.y,.2)*.9+p*.02+time*.01))' : '.2'}; vec3 ceu=mix(hor,top,smoothstep(.05,.7,R.y)); ceu=mix(ceu,hor*1.15,nuv*.6);
          outgoingLight+=ceu*(fr*.95+.05)*(1.-esp); float g=pow(max(dot(R,sunD),0.),420.); outgoingLight+=sunC*g*3.; diffuseColor.a=min(1.,diffuseColor.a+fr*.6*step(.0,dp)+g); }
        #include <output_fragment>`);
  }, U);
  m.userData.tex = t; return m;
}
if (REAL) {
  const _bm = GameMap.prototype.buildMeshes;
  GameMap.prototype.buildMeshes = function () {
    const d0 = this.def, d = this.def = Object.assign(Object.create(null), d0, { tuftMul: d0.ground === 'snow' ? 0 : d0.ground ? 0.25 : 0 }); d.pal = d0.pal;
    _bm.call(this); this.def = d0;
    const W = this.W, H = this.H, b = d0.biome || '', cave = d0.cave || d0.dungeon;
    let [base, path] = RL_BASE[b] || (d0.ground === 'snow' ? [4, 1] : cave ? [7, 5] : [0, 1]); if (d0.town) path = 5;
    this.rlBase = base;
    // peso de cada camada por vértice
    const aw = new Float32Array((W + 1) * (H + 1) * 3);
    for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) {
      let p = 0, c = 0, s = 0; for (let dz = -1; dz <= 0; dz++) for (let dx = -1; dx <= 0; dx++) { const t = this.tile[this.ti(clamp(i + dx, 0, W - 1), clamp(j + dz, 0, H - 1))]; if (t === T_PATH) p++; else if (t === T_CLIFF) c++; else if (t === T_SAND || t === T_WATER) s++; }
      const k = this.vi(i, j) * 3; aw[k] = p / 4; aw[k + 1] = c / 4; aw[k + 2] = s / 4;
    }
    const T = this.terrain; T.geometry.setAttribute('aW', new THREE.BufferAttribute(aw, 3)); T.material.dispose(); T.material = rlTerrainMat(base, path); T.castShadow = !GFX_LOW;
    // borda externa e água
    for (const o of this.group.children) {
      if (!o.isMesh || !o.geometry || o.geometry.type !== 'PlaneGeometry' || o.rotation.x > -1) continue;
      if (o.material.map) { const m = rlWater(this, W, H, d0); o.material.dispose(); o.material = m; o.castShadow = false; this.rlTex = m.userData.tex; }
      else if (!d0.water) { const c = o.material.color, m = rlTerrainMat(cave ? 2 : base === 0 || base === 6 ? 6 : base, path, true); m.color.copy(cave ? c : new THREE.Color(d0.pal.g2)); o.receiveShadow = true; o.geometry.setAttribute('aW', new THREE.BufferAttribute(new Float32Array(12), 3)); o.material = m; }
    }
    this.rlEdge(d0, W, H); this.rlGrass(d0, W, H, base);
  };
  // floresta (ou pedras) além da borda, para o mundo não acabar num paredão liso
  GameMap.prototype.rlEdge = function (d, W, H) {
    if (d.water || d.cave || d.dungeon || GFX_LOW) return; const r = mulberry32(this.seed + 4242), B = new Batcher(), kinds = [].concat(d.trees || 'round').filter((k) => ['round', 'tall', 'pine', 'palm', 'deadtree', 'cactus', 'bush', 'rock', 'bigshroom'].includes(k)); if (!kinds.length) kinds.push('rock');
    const n = Math.round((W + H) * (d.town ? 1.5 : 0.6 + Math.min(1.6, (d.treeDensity || 0.03) * 22)) * (Real.q() === 'alta' ? 1 : 0.6));
    for (let i = 0; i < n; i++) {
      const side = Math.floor(r() * 4), q = 1.2 + r() ** 1.5 * 15, a = r(); let x, z; if (side < 2) { x = -12 + a * (W + 24); z = side ? H + q : -q; } else { z = -12 + a * (H + 24); x = side === 2 ? -q : W + q; }
      if (this.portals.some((p) => Math.hypot(p.x - x, p.z - z) < 7)) continue;
      let k = kinds[Math.floor(r() * kinds.length)]; if (r() < 0.12) k = 'rock';
      PROP3D[k](B, { k, x, z, c: r(), s: 1 }, 4.95, (0.95 + r() * 0.6) * (k === 'rock' ? 1.8 : 1), r() * TAU, d, { lights: { length: 99 }, group: this.group, waterLevel: -99 });
    }
    B.build(this.group);
  };
  GameMap.prototype.rlGrass = function (d, W, H, base) {
    if (d.cave || d.dungeon || (base !== 0 && base !== 6) || !Real.nv()) return;
    const q = Real.q(), mul = q === 'alta' ? 1 : q === 'media' ? 0.3 : 0, dens = (base === 0 ? 5.2 : 2.0) * (['savana', 'estepe', 'planalto', 'gigantes', 'tempestade'].includes(d.biome) ? 0.75 : 1) * mul;
    const r = mulberry32(this.seed + 777), col = this.terrain.geometry.attributes.color, B = 18, mat = rlLeafMat('lamina'), cells = new Map(), m4 = new THREE.Matrix4(), e = new THREE.Euler(), qn = new THREE.Quaternion(), P = V3(0, 0, 0), S = V3(1, 1, 1), c = new THREE.Color();
    for (let z = 1; z < H - 1; z++) for (let x = 1; x < W - 1; x++) {
      const k = this.ti(x, z); if (this.tile[k] !== T_GRASS) continue; if (d.town && this.block[k]) continue;
      const f = vnoiseField(x, z, this.seed), n = dens * (0.25 + f * 1.5), cnt = Math.floor(n) + (r() < n % 1 ? 1 : 0);
      for (let i = 0; i < cnt; i++) { const px = x + r(), pz = z + r(), key = Math.floor(px / B) + ',' + Math.floor(pz / B); if (!cells.has(key)) cells.set(key, []); cells.get(key).push([px, pz, (0.6 + r() * 0.55) * (0.7 + f * 0.6), r() * TAU, this.vi(x, z), 0.85 + r() * 0.45]); }
    }
    for (const L of cells.values()) {
      const g0 = rlTuft(L.length % 3, q === 'alta' ? 15 : q === 'media' ? 9 : 6), g = new THREE.BufferGeometry(); g.index = g0.index; for (const a in g0.attributes) g.setAttribute(a, g0.attributes[a]);
      g.userData.proxy = true; const bb = new THREE.Box3(), im = new THREE.InstancedMesh(g, mat, L.length);
      L.forEach(([x, z, s, a, vi, v], i) => { P.set(x, this.heightAt(x, z) - 0.02, z); bb.expandByPoint(P); qn.setFromEuler(e.set(0, a, 0)); S.set(s * 1.1, s, s * 1.1); im.setMatrixAt(i, m4.compose(P, qn, S)); c.setRGB(col.getX(vi) * v, col.getY(vi) * v, col.getZ(vi) * v * 0.9); im.setColorAt(i, c); });
      g.boundingSphere = bb.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 1; im.receiveShadow = true; this.group.add(im);
    }
  };
  const _dis = GameMap.prototype.dispose; GameMap.prototype.dispose = function () { if (this.rlTex) this.rlTex.dispose(); _dis.call(this); };
}
// tufo de grama em geometria: lâminas finas e curvas, claras na ponta e escuras na base
function rlTuft(v, n) {
  const key = 'tufo' + v + n; if (Real.geos[key]) return Real.geos[key]; const r = mulberry32(91 + v * 17), p = [], nr = [], uv = [], ao = [], ix = [];
  for (let i = 0; i < n; i++) {
    const a = i * 2.399 + r(), d = 0.24 * Math.sqrt((i + 0.5) / n), x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.13 + r() * 0.17, b = 0.05 + r() * 0.14, w = 0.011 + r() * 0.009, f = r() * TAU, dx = Math.cos(f), dz = Math.sin(f), hue = r(), o = p.length / 3;
    for (const [t, k] of [[0, 1], [0.55, 0.8]]) for (const s of [-1, 1]) { p.push(x + dx * b * t * t - dz * w * k * s, h * t, z + dz * b * t * t + dx * w * k * s); uv.push(hue, t); ao.push(0.45 + 0.6 * t); }
    p.push(x + dx * b, h * 0.95, z + dz * b); uv.push(hue, 1); ao.push(1.1); for (let k = 0; k < 5; k++) nr.push(dx * 0.25, 0.94, dz * 0.25);
    ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3)); g.setAttribute('aUF', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aAO', new THREE.Float32BufferAttribute(ao, 1)); g.setIndex(ix);
  return (Real.geos[key] = g);
}
function vnoiseField(x, z, seed) { return clamp(fbm(x * 0.12, z * 0.12, seed + 31, 2) * 1.5 - 0.25, 0, 1); }
// ---------------- céu, hora do dia e chuva ----------------
const RL_DAY = [ // fase, cor do sol, força, céu ambiente, força, tinta do céu, elevação (graus)
  [0.00, '#ff9a5a', 1.5, '#b8b0d8', 0.75, [0.95, 0.68, 0.62], 24], [0.09, '#ffdcae', 2.7, '#c8dcf8', 1.0, [1, 0.97, 0.95], 44], [0.30, '#fff0d8', 3.0, '#cfe2ff', 1.05, [1, 1, 1], 62],
  [0.55, '#ffe0b4', 2.8, '#cfdcf4', 1.0, [1, 0.97, 0.93], 44], [0.65, '#ffb46a', 2.6, '#c8bcd8', 0.85, [1.05, 0.78, 0.6], 26], [0.71, '#ff7a4a', 1.2, '#9a90c8', 0.7, [0.62, 0.38, 0.42], 22],
  [0.76, '#9ab8ff', 1.0, '#6a86c8', 0.62, [0.07, 0.1, 0.2], 40], [0.95, '#9ab8ff', 1.0, '#6a86c8', 0.62, [0.07, 0.1, 0.2], 48], [1.0, '#ff9a5a', 1.5, '#b8b0d8', 0.75, [0.95, 0.68, 0.62], 24],
];
Object.assign(Real, {
  c1: new THREE.Color(), c2: new THREE.Color(), sky0: new THREE.Color(), fixo: true, lampT: 0, lampPos: [],
  phase() { return this.forcePhase != null ? this.forcePhase : ((G.p ? G.p.playTime : 0) / 1320 + 0.14) % 1; },
  hora() { const h = (this.phase() / 0.71 * 13 + 6); return this.phase() < 0.71 ? h : 19 + (this.phase() - 0.71) / 0.29 * 11; },
  onMap(map) {
    const d = map.def, L = d.light || L_DAY; this.sky0.set(d.sky); const lum = this.sky0.r * 0.21 + this.sky0.g * 0.71 + this.sky0.b * 0.07;
    this.cave = !!(d.cave || d.dungeon); this.fixo = this.cave || lum < 0.06; this.L = L; this.U.snow.value = d.ground === 'snow' ? 1 : 0;
    this.lampPos = map.decor.filter((o) => o.k === 'lamp' || o.k === 'torch' || o.k === 'campfire').map((o) => [o.x, map.heightAt(o.x, o.z) + 2, o.z]);
    this.canRain = !this.fixo && !d.particles?.match(/snow|sand|rain|ash|salt|stars/) && !['celeste', 'sal'].includes(d.biome); if (d.biome === 'tempestade') { this.rain = 1; }
    this.storm = d.biome === 'tempestade'; if (!this.canRain && !this.storm) { this.rainOn = false; this.rain = 0; }
    this.fogNear = G.scene.fog.near; this.fogFar = G.scene.fog.far; this.sky(0);
  },
  sky(dt) {
    const U = this.U, s = G.scene; if (!G.map || !this.L) return; const L = this.L;
    if (this.canRain) { this.rainT -= dt; if (this.rainT <= 0) { this.rainOn = !this.rainOn; this.rainT = this.rainOn ? 50 + Math.random() * 50 : 200 + Math.random() * 260; } }
    const alvo = this.storm ? 1 : this.rainOn && this.canRain ? 1 : 0; this.rain += clamp(alvo - this.rain, -dt * 0.12, dt * 0.12); U.wet.value = clamp(this.rain * 1.2, 0, 1);
    if (this.fixo) {
      const c = this.cave ? 1 : 1.5;
      const k = this.cave ? 0.42 : 0.2; G.sun.color.set(L.sun[0]).lerp(this.c1.set('#ffe9cc'), k); G.sun.intensity = Math.max(1.0, L.sun[1] * 2.9) * c; G.hemi.color.set(L.hemi[0]).lerp(this.c1.set('#a8a4a0'), k); G.hemi.groundColor.set(L.hemi[1]).lerp(this.c1.set(L.hemi[0]), 0.35); G.hemi.intensity = L.hemi[2] * 2.1 * c;
      U.sunD.value.set(0.42, 0.85, 0.3).normalize(); U.top.value.copy(this.sky0).multiplyScalar(1.4); U.hor.value.copy(this.sky0).lerp(this.c1.set(L.hemi[0]), 0.12); U.day.value = 0.4; this.night = 0;
      s.background.copy(this.sky0); s.fog.color.copy(this.sky0);
    } else {
      const p = this.phase(); let i = 0; while (i < RL_DAY.length - 2 && RL_DAY[i + 1][0] <= p) i++; const A = RL_DAY[i], B = RL_DAY[i + 1], t = clamp((p - A[0]) / (B[0] - A[0]), 0, 1), nub = this.rain;
      const noite = clamp(p < 0.71 || p > 0.995 ? 0 : p < 0.76 ? (p - 0.71) / 0.05 : p > 0.95 ? (1 - p) / 0.05 : 1, 0, 1); this.night = noite; U.day.value = (1 - noite * 0.85) * (1 - nub * 0.6);
      G.sun.color.set(A[1]).lerp(this.c1.set(B[1]), t).multiply(this.c1.set(L.sun[0]).lerp(this.c2.setRGB(1, 1, 1), 0.55)); G.sun.intensity = lerp(A[2], B[2], t) * (L.sun[1] / 0.62) * (1 - nub * 0.72);
      G.hemi.color.set(A[3]).lerp(this.c1.set(B[3]), t); G.hemi.groundColor.set(this.L.hemi[1]).multiplyScalar(0.9); G.hemi.intensity = lerp(A[4], B[4], t) * (L.hemi[2] / 0.6) * (1 + nub * 0.12);
      const el = lerp(A[6], B[6], t) * Math.PI / 180, az = 0.65 + (noite > 0.5 ? 1.9 : (p - 0.3) * 2.6); U.sunD.value.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
      const T = this.c2.setRGB(lerp(A[5][0], B[5][0], t), lerp(A[5][1], B[5][1], t), lerp(A[5][2], B[5][2], t));
      U.hor.value.copy(this.sky0).lerp(this.c1.setRGB(0.78, 0.86, 0.93), 0.45).multiply(T); U.top.value.copy(this.sky0).multiply(this.c1.set('#6a9ae0')).multiplyScalar(0.95).multiply(T);
      const cz = this.c1.setRGB(0.30, 0.34, 0.38).multiplyScalar(1 - noite * 0.88); U.hor.value.lerp(cz, nub * 0.8); U.top.value.lerp(cz, nub * 0.85);
      s.background.copy(U.hor.value); s.fog.color.copy(U.hor.value); s.fog.near = this.fogNear * (1 - nub * 0.45); s.fog.far = this.fogFar * (1 - nub * 0.18);
    }
    U.sunC.value.copy(G.sun.color).multiplyScalar(G.sun.intensity);
    // postes e tochas perto do herói iluminam o chão
    if (this.lamps && G.hero) {
      this.lampT -= dt; if (this.lampT <= 0) { this.lampT = 0.4; const h = G.hero.pos; const near = this.lampPos.map((q) => [q, (q[0] - h.x) ** 2 + (q[2] - h.z) ** 2]).sort((a, b) => a[1] - b[1]); this.lamps.forEach((l, k) => { const n = near[k]; l.userData.on = n && n[1] < 900 ? 1 : 0; if (n) l.position.set(...n[0]); }); }
      const f = this.cave ? 1.5 : this.night * 2.6; this.lamps.forEach((l, k) => { l.intensity = l.userData.on * f * (0.92 + 0.08 * Math.sin(G.now * 9 + k * 2)); });
    }
    if (this.dome) { this.dome.position.copy(G.camera.position); this.dome.visible = !this.cave; }
    if (this.drops) {
      this.drops.visible = this.rain > 0.02 && !this.cave;
      if (this.drops.visible) { const h = G.hero.pos; this.drops.position.set(Math.round(h.x), h.y, Math.round(h.z)); this.drops.material.uniforms.t.value = G.now; this.drops.material.uniforms.a.value = this.rain * 0.34; this.drops.material.uniforms.c.value.copy(U.hor.value).lerp(this.c1.setRGB(1, 1, 1), 0.35); }
    }
    this.som();
  },
  build() {
    // cúpula do céu: degradê, sol, nuvens e estrelas
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: Object.assign({ noite: { value: 0 } }, this.U),
      vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 vD; uniform vec3 top,hor,sunC,sunD; uniform float time,day,wet;${RL_NOISE}
        void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); vec3 c=mix(hor,top,pow(smoothstep(0.,.55,y),.7)); float s=max(dot(d,sunD),0.);
         c+=sunC*(pow(s,900.)*4.+pow(s,24.)*.05)*(1.-wet); vec2 q=d.xz/(y+.12)*1.4+time*.006; float n=fbm2(q); float cb=smoothstep(.48-wet*.25,.78-wet*.2,n)*smoothstep(.0,.12,y); float n2=fbm2(q+sunD.xz*.12);
         c=mix(c,mix(hor*.72,hor*1.12+sunC*.12,clamp(.5+(n-n2)*5.,0.,1.)),cb*.85); vec2 g=floor(d.xz/(y+.3)*90.); c+=step(.992,h21(g))*(1.-day)*(1.-cb)*step(.05,y)*.5*h21(g+3.);
         gl_FragColor=vec4(c,1.); #include <tonemapping_fragment>
         #include <encodings_fragment>
        }`.replace('gl_FragColor=vec4(c,1.); #include', 'gl_FragColor=vec4(c,1.);\n#include') });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 16), m); this.dome.renderOrder = -1000; this.dome.frustumCulled = false; G.scene.add(this.dome);
    // chuva: riscos que caem no shader
    const n = GFX_LOW ? 300 : 1100, p = new Float32Array(n * 6), e = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = (Math.random() - 0.5) * 34, z = (Math.random() - 0.5) * 34, y = Math.random() * 16; for (let k = 0; k < 2; k++) { p.set([x, y, z], i * 6 + k * 3); e[i * 2 + k] = k; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1));
    this.drops = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 0 }, c: { value: new THREE.Color(1, 1, 1) } },
      vertexShader: 'attribute float e; uniform float t; varying float vE; void main(){ vE=e; vec3 p=position; p.y=mod(p.y-t*17.,16.)-2.+e*.55; p.x+=(p.y)*.10; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: 'uniform float a; uniform vec3 c; varying float vE; void main(){ gl_FragColor=vec4(c,a*(1.-vE*.8));\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' })); this.drops.frustumCulled = false; this.drops.visible = false; G.scene.add(this.drops);
    if (!GFX_LOW) this.lamps = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffb060', 0, 11, 1.7); G.scene.add(l); return l; });
  },
  // vento, chuva, água e grilos (ruído filtrado)
  som() {
    if (typeof Audio === 'undefined' || !Audio.ctx || !Audio.noiseBuf || !G.hero) return; const c = Audio.ctx;
    if (!this.au) {
      const b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), a = b.getChannelData(0); let v = 0; for (let i = 0; i < a.length; i++) { v = v * 0.86 + (Math.random() * 2 - 1) * 0.14; a[i] = (v * 2.2 + (Math.random() * 2 - 1) * 0.25); }
      const mk = (type, f, q, rate) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = rate; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(Audio.sfx); s.start(); return { g, fl }; };
      this.au = { vento: mk('bandpass', 380, 0.6, 0.6), chuva: mk('highpass', 1400, 0.3, 1), agua: mk('bandpass', 700, 0.8, 0.8) }; this.auT = 0;
    }
    if (G.now - this.auT < 0.5 && G.now >= this.auT) return; this.auT = G.now; const t = c.currentTime, set = (n, v) => this.au[n].g.gain.setTargetAtTime(v, t, 0.6), h = G.hero.pos, M = G.map; let w = 0;
    if (M.waterLevel > -50 && !M.def.lava) for (let k = 0; k < 16; k++) { const a = k * 0.785, r = k < 8 ? 3 : 7, x = Math.floor(h.x + Math.cos(a) * r), z = Math.floor(h.z + Math.sin(a) * r); if (x > 0 && z > 0 && x < M.W && z < M.H && M.tile[M.ti(x, z)] === T_WATER) w += k < 8 ? 0.12 : 0.05; }
    set('vento', this.cave ? 0.015 : 0.03 + 0.035 * Math.min(2.4, Wind.str.value) * (0.7 + 0.3 * Math.sin(G.now * 0.4))); this.au.vento.fl.frequency.setTargetAtTime(330 + 130 * Math.sin(G.now * 0.23), t, 1.2); set('chuva', this.cave ? 0 : this.rain * 0.2); set('agua', Math.min(0.13, w * 0.12));
  },
});
// ---------------- pós-processamento ----------------
const RL_QV = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
Real.Post = {
  on: false, scale: 1, ao: true,
  init(r) {
    const gl = r.getContext(); if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return; this.r = r;
    const rt = (o) => new THREE.WebGLRenderTarget(4, 4, Object.assign({ type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }, o));
    this.main = rt({ depthBuffer: true, samples: 4 }); this.main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.aoT = rt({ type: THREE.UnsignedByteType }); this.b1 = rt(); this.b1b = rt(); this.b2 = rt(); this.b2b = rt();
    const Q = (fs, u) => new THREE.ShaderMaterial({ vertexShader: RL_QV, fragmentShader: 'varying vec2 vUv;\n' + fs, uniforms: u, depthTest: false, depthWrite: false });
    const inv = { value: new THREE.Matrix4() }, px = { value: new THREE.Vector2() }, dep = { value: this.main.depthTexture }, ipv = { value: new THREE.Matrix4() }, prj = { value: new THREE.Matrix4() };
    this.u = { inv, px, dep, ipv, prj };
    const POS = 'uniform sampler2D dep; uniform mat4 inv; vec3 pos(vec2 uv){ float z=texture2D(dep,uv).r; vec4 p=inv*vec4(vec3(uv,z)*2.-1.,1.); return p.xyz/p.w; }\n';
    this.mAO = Q(POS + `uniform vec2 px; uniform mat4 prj; void main(){ vec3 P=pos(vUv); if(P.z<-75.){ gl_FragColor=vec4(1.); return; }
      vec3 a=pos(vUv+vec2(px.x,0.))-P, a2=P-pos(vUv-vec2(px.x,0.)), b=pos(vUv+vec2(0.,px.y))-P, b2=P-pos(vUv-vec2(0.,px.y)); vec3 N=normalize(cross(abs(a.z)<abs(a2.z)?a:a2,abs(b.z)<abs(b2.z)?b:b2));
      float o=0., rr=.85, an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283; float sc=rr*prj[1][1]*.5/-P.z; vec2 asp=vec2(prj[0][0]/prj[1][1],1.);
      for(int i=0;i<12;i++){ float k=(float(i)+.5)/12., t=an+float(i)*2.4; vec2 of=vec2(cos(t),sin(t))*sqrt(k)*sc*asp; vec3 v=pos(vUv+of)-P; float l=length(v); o+=max(0.,dot(N,v/max(l,.001))-.12)*smoothstep(rr*1.6,rr*.3,l); }
      gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.3,0.,1.)),1.); }`, { dep, inv, px, prj });
    this.mBr = Q('uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int x=0;x<2;x++)for(int y=0;y<2;y++) c+=min(texture2D(t,vUv+(vec2(x,y)-.5)*px*2.).rgb,vec3(12.)); c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(1.3,3.4,l),1.); }', { t: { value: this.main.texture }, px });
    this.mBl = Q('uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,vUv).rgb*.227; c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316; c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.mOut = Q(RL_NOISE + `uniform sampler2D t,tb,tb2,ta,dep; uniform vec2 pa; uniform mat4 ipv; uniform float useAO,nuvem,time,expo,noite; uniform vec3 luz;
      vec3 aces(vec3 c){ c*=expo/.6; c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c; vec3 a=c*(c+.0245786)-.000090537, b=c*(.983729*c+.4329510)+.238081; c=a/b; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }
      void main(){ vec3 c=texture2D(t,vUv).rgb; float z=texture2D(dep,vUv).r;
       if(z<.99999){ vec4 w=ipv*vec4(vec3(vUv,z)*2.-1.,1.); w/=w.w;
        if(useAO>.5){ float a=0.; for(int x=-1;x<=2;x++)for(int y=-1;y<=2;y++) a+=texture2D(ta,vUv+(vec2(x,y)-.5)*pa).r; a/=16.; c*=mix(vec3(.10,.09,.12),vec3(1.),a); }
        float s=smoothstep(.46,.66,fbm2(w.xz*.028+vec2(time*.016,time*.009))); c*=1.-s*nuvem; }
       c+=texture2D(tb,vUv).rgb*.22+texture2D(tb2,vUv).rgb*.24; c=aces(c);
       c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); float l=dot(c,vec3(.3,.59,.11)); { float sa=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)); c=max(mix(vec3(l),c,1.34-.24*sa),0.); } c=mix(c,c*c*(3.-2.*c),.22); c*=mix(vec3(1.),vec3(.95,.98,1.06),noite);
       vec2 q=vUv-.5; c*=1.-dot(q,q)*.42; c+=(h21(gl_FragCoord.xy+fract(time))-.5)/160.; gl_FragColor=vec4(c,1.); }`,
      { t: { value: this.main.texture }, tb: { value: this.b1.texture }, tb2: { value: this.b2.texture }, ta: { value: this.aoT.texture }, dep, ipv, pa: { value: new THREE.Vector2() }, useAO: { value: 1 }, nuvem: { value: 0 }, time: Real.U.time, expo: { value: 1 }, noite: { value: 0 } });
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mAO); this.quad.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.quad); this.ok = true;
  },
  size() {
    const v = this.r.getDrawingBufferSize(new THREE.Vector2()), w = Math.max(8, Math.round(v.x * this.scale)), h = Math.max(8, Math.round(v.y * this.scale)); if (w === this.w && h === this.h) return; this.w = w; this.h = h;
    this.main.setSize(w, h); this.aoT.setSize(w >> 1, h >> 1); this.b1.setSize(w >> 2, h >> 2); this.b1b.setSize(w >> 2, h >> 2); this.b2.setSize(w >> 4, h >> 4); this.b2b.setSize(w >> 4, h >> 4);
    this.u.px.value.set(1 / w, 1 / h); this.mOut.uniforms.pa.value.set(2 / w, 2 / h);
  },
  pass(m, to) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.sc, this.cam); },
  blur(a, b, w, h) { const u = this.mBl.uniforms; u.t.value = a.texture; u.d.value.set(1 / w, 0); this.pass(this.mBl, b); u.t.value = b.texture; u.d.value.set(0, 1 / h); this.pass(this.mBl, a); },
  draw(scene, cam) {
    const r = this.r; this.size(); r.setRenderTarget(this.main); r.render(scene, cam); const sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    this.u.inv.value.copy(cam.projectionMatrixInverse); this.u.prj.value.copy(cam.projectionMatrix); this.u.ipv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse);
    if (this.ao) this.pass(this.mAO, this.aoT); this.pass(this.mBr, this.b1); this.blur(this.b1, this.b1b, this.w >> 2, this.h >> 2);
    this.mBl.uniforms.t.value = this.b1.texture; this.mBl.uniforms.d.value.set(2 / this.w, 2 / this.h); this.pass(this.mBl, this.b2); this.blur(this.b2, this.b2b, this.w >> 4, this.h >> 4); this.blur(this.b2, this.b2b, this.w >> 5, this.h >> 5);
    const o = this.mOut.uniforms; o.useAO.value = this.ao ? 1 : 0; o.nuvem.value = Real.fixo ? 0 : 0.34 * Real.U.day.value * (1 - Real.rain); o.expo.value = Real.expo(); o.noite.value = Real.night || 0; this.pass(this.mOut, null); r.shadowMap.autoUpdate = sh;
  },
};
Real.expo = function () { return this.cave ? 1.3 : 0.89 + (this.night || 0) * 0.5 + this.rain * 0.12; };
Real.useQuality = function () {
  const q = this.q(), P = this.Post, r = G.renderer; if (!r) return; P.on = !!P.ok && q === 'alta'; P.scale = 1; P.ao = true; this.slow = 0;
  r.toneMapping = P.on ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping; r.outputEncoding = P.on ? THREE.LinearEncoding : THREE.sRGBEncoding;
  if (G.scene) G.scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => (m.needsUpdate = true)); });
};
Real.draw = function (dt) {
  const r = G.renderer; if (this.Post.on) this.Post.draw(G.scene, G.camera); else { r.toneMappingExposure = this.expo(); r.render(G.scene, G.camera); }
  // se o aparelho não acompanha, reduz a resolução interna e depois a oclusão
  if (this.auto === false || !G.running || document.hidden) return; const lim = G.fpsCap ? 1 / 24 : 1 / 34; this.avg = lerp(this.avg || 0.016, Math.min(0.2, dt), 0.04); this.slow = this.avg > lim ? (this.slow || 0) + dt : 0;
  if (this.slow > 4) { this.slow = 0; this.avg = 0.016; const P = this.Post; if (P.on) { if (P.scale > 0.8) P.scale = 0.8; else if (P.ao) P.ao = false; else if (P.scale > 0.6) P.scale = 0.6; } else if (r.getPixelRatio() > 0.8) { r.setPixelRatio(Math.max(0.75, r.getPixelRatio() * 0.8)); r.setSize(window.innerWidth, window.innerHeight, false); } }
};
// ---------------- carregamento das texturas ----------------
Real.load = async function () {
  const img = (s) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
  const S = GFX_LOW || (matchMedia('(pointer:coarse)').matches) ? 256 : 512, N = TEX_DATA.c.length;
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d', { willReadFrequently: true });
  const arr = async (list, srgb) => {
    const d = new Uint8Array(S * S * 4 * N), ims = await Promise.all(list.map(img));
    ims.forEach((im, k) => { x.drawImage(im, 0, 0, S, S); const px = x.getImageData(0, 0, S, S).data; d.set(px, k * S * S * 4); if (srgb) { let a = 0, b = 0, c = 0, n = 0; for (let i = 0; i < px.length; i += 52) { a += (px[i] / 255) ** 2.2; b += (px[i + 1] / 255) ** 2.2; c += (px[i + 2] / 255) ** 2.2; n++; } this.U.mean.value[k].set(a / n, b / n, c / n); } });
    const t = new THREE.DataArrayTexture(d, S, S, N); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; return t;
  };
  this.U.tC.value = await arr(TEX_DATA.c, true); this.U.tN.value = await arr(TEX_DATA.n, false);
  const f = new THREE.Texture(await img(TEX_DATA.folhas)); f.anisotropy = 4; f.needsUpdate = true; this.U.tF.value = f; this.loaded = true;
};
// ---------------- prévia 3D na criação do personagem ----------------
Real.preview = function (ctx, cv, look, dt) {
  if (!M3D.loaded || !VIS3D || !G.renderer || (REAL && !this.loaded) || G.map) return false;
  try {
    let P = this.pv; if (!P) { const s = new THREE.Scene(); s.add(new THREE.HemisphereLight('#dfeaff', '#a08870', REAL ? 1.25 : 0.7)); const l = new THREE.DirectionalLight('#ffe6c4', REAL ? 2.9 : 0.6); l.position.set(2, 3, 4); s.add(l); const b = new THREE.DirectionalLight('#8fc0ff', REAL ? 1.6 : 0.2); b.position.set(-3, 2, -3); s.add(b); const c = new THREE.PerspectiveCamera(26, 1, 0.1, 50); P = this.pv = { s, c, h: new Hero3D(s, look, false), a: 0.35 }; P.h.shadow.visible = false; }
    P.h.setLook(look); P.a += dt * 0.55; P.t = (P.t || 0) + dt; P.h.yaw = P.h.tyaw = this.pvClose > 0 ? (P.a = angLerp(P.a, 0.28 + 0.3 * Math.sin(P.t * 0.8), 0.18)) : P.a; P.h.update(dt, { heightAt: () => 0 }); const r = G.renderer, pr = r.getPixelRatio(), k = 2;
    if (!cv.dataset.r) { cv.dataset.r = '1'; cv.style.webkitMaskImage = cv.style.maskImage = 'radial-gradient(ellipse closest-side, #000 72%, transparent)'; }
    const w = cv.width, h = cv.height; P.c.aspect = w / h; this.pvClose = Math.max(0, (this.pvClose || 0) - dt); P.z = lerp(P.z || 0, this.pvClose > 0 ? 1 : 0, 0.16); P.c.position.set(0, lerp(1.2, 1.80, P.z), lerp(4.95, 1.55, P.z)); P.c.lookAt(0, lerp(0.98, 1.755, P.z), 0); P.c.updateProjectionMatrix();
    r.setPixelRatio(1); r.setSize(w * k, h * k, false); const tm = r.toneMapping, oe = r.outputEncoding, al = r.getClearAlpha(); if (REAL) { r.toneMapping = THREE.ACESFilmicToneMapping; r.outputEncoding = THREE.sRGBEncoding; r.toneMappingExposure = 0.95; }
    P.s.background = P.bg || (P.bg = new THREE.Color('#5f9fa8')); r.setRenderTarget(null); r.render(P.s, P.c); ctx.clearRect(0, 0, w, h); ctx.drawImage(r.domElement, 0, 0, w, h); r.toneMapping = tm; r.outputEncoding = oe; r.setPixelRatio(pr); G.resize(); return true;
  } catch (e) { console.warn(e); return false; }
};
Real.previewEnd = function () { if (this.pv) { this.pv.h.dispose(); this.pv = null; } };
// ---------------- ligações com o jogo ----------------
if (REAL) {
  // Média e Baixa não têm pós-processamento: a mesma vivacidade de cor entra junto do tone mapping
  THREE.ShaderChunk.tonemapping_fragment = '#if defined( TONE_MAPPING )\n\tgl_FragColor.rgb = toneMapping( gl_FragColor.rgb );\n\tgl_FragColor.rgb = max( mix( vec3( dot( gl_FragColor.rgb, vec3( .2126, .7152, .0722 ) ) ), gl_FragColor.rgb, 1.2 ), 0. );\n#endif';
  Real.ready = Real.load().catch((e) => { console.warn('texturas', e); });
  const _md = M3D.ready; M3D.ready = Promise.all([_md, Real.ready]);
  { const _start = G.start; G.start = function (p) { if (!Real.loaded) { Real.ready.then(() => _start.call(G, p)); return; } return _start.call(G, p); }; }
  { const _i = G.init; G.init = function () { _i.call(this); this.renderer.outputEncoding = THREE.sRGBEncoding; Real.Post.init(this.renderer); Real.build(); this.pitch = 0.8; Real.useQuality(); }; }
  {
    const _q = TouchUI.setQuality; TouchUI.setQuality = function (q, s) {
      const a = Real.nivel; _q.call(this, q, s); const n = Real.nivel = Real.nv();
      if (a != null && a !== n) { // materiais e detalhes mudam com a qualidade: refaz o mapa e o herói
        M3D._pm = M3D._cm = null; M3D._wm = {}; Real.mats = {}; const old = Real.geos; Real.geos = {}; setTimeout(() => { for (const g of Object.values(old)) for (const x of g.isBufferGeometry ? [g] : [g.wood, g.leaf]) if (x) x.dispose(); }, 0); if (Real.lamC) Real.lamC = {};
        if (G.running && G.map && G.hero) { const L = G.hero.lookKey; if (L && G.hero.is3d) { G.hero.lookKey = null; G.hero.setLook(JSON.parse(L)); } if ((a === 0) === (n === 0)) G.loadMap(G.map.id, { x: G.hero.pos.x, z: G.hero.pos.z }); }
      }
      Real.useQuality();
    };
  }
  { const _l = G.loadMap; G.loadMap = function () { const r = _l.apply(this, arguments); if (this.map) Real.onMap(this.map); return r; }; }
  { const _u = GameMap.prototype.update; GameMap.prototype.update = function (t, dt, f) { _u.apply(this, arguments); if (G.map === this) { Real.U.time.value = t; Real.sky(dt); } }; }
  {
    const _c = G.updateCamera, t = new THREE.Vector3(), R = 48 / 2048; G.updateCamera = function (dt) {
      _c.call(this, dt); const cam = this.camera, m = this.map; if (m && this.pitch < 0.6) { const y = m.heightAt(cam.position.x, cam.position.z) + 0.7; if (cam.position.y < y) { cam.position.y = y; cam.lookAt(this.camT); } }
      // a sombra anda em passos de um texel, para não tremer
      const c = this.camT, D = Real.U.sunD.value; t.set(Math.round(c.x / R / 4) * R * 4, Math.round(c.y * 4) / 4, Math.round(c.z / R / 4) * R * 4); this.sun.target.position.copy(t); this.sun.position.copy(t).addScaledVector(D, 38); this.sun.target.updateMatrixWorld();
      cam.updateMatrixWorld(); Real.U.hero.value.set(this.hero.pos.x, this.hero.pos.y + 1, this.hero.pos.z).applyMatrix4(cam.matrixWorldInverse);
    };
  }
}
