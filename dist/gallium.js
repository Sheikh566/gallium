/* @ds-bundle: {"format":4,"namespace":"Gallium","components":[{"name":"Button"},{"name":"Toggle"},{"name":"Segmented"},{"name":"Slider"},{"name":"Pool"},{"name":"Glyph"},{"name":"Badge"},{"name":"TextField"},{"name":"Checkbox"},{"name":"RadioGroup"},{"name":"Progress"},{"name":"Spinner"},{"name":"Toast"},{"name":"Dialog"},{"name":"Menu"},{"name":"Tooltip"}]} */
/*
  Gallium: a liquid-metal component library.
  Every metal surface is rendered by one shared WebGL2 renderer:
    1. each component describes its liquid as 2D signed-distance primitives (boxes, capsules, stars, hearts, rings, drops),
       joined by a smooth union so nearby drops grow a neck;
    2. the distance field becomes a height field: "puddle" (flat top, curved meniscus) or "inflated" (sqrt of distance, with ridges);
    3. per pixel normals come from that height field (plus press ripples, rim lumps and a gentle sag);
    4. the view ray reflects off the normal into a procedural studio (zenith dome, softbox, paned window, black flags,
       and a floor tinted by the page colour), weighted by Schlick Fresnel for a metal, ACES tone-mapped;
    5. springs move the primitives, so shapes stretch, overshoot and settle like a liquid held by surface tension.
  The shared GL canvas is offscreen; each component blits its region into its own 2D canvas.
*/
(function () {
  'use strict';
  var R = window.React;
  var h = R.createElement;
  var NS = (window.Gallium = window.Gallium || {});

  var RM = false;
  try {
    var rmq = window.matchMedia('(prefers-reduced-motion: reduce)');
    RM = rmq.matches;
    rmq.addEventListener('change', function (e) {
      RM = e.matches;
      if (RM) { E.yaw.snap(0); E.pitch.snap(0); }
      E.items.forEach(function (it) { it.dirty = true; });
      wake();
    });
  } catch (e) {}

  /* ---------- springs ---------- */
  function Spring(x, k, z) { this.x = x; this.v = 0; this.t = x; this.k = k || 300; this.z = z == null ? 0.45 : z; }
  Spring.prototype.set = function (k, z) { this.k = k; this.z = z; return this; };
  Spring.prototype.snap = function (x) { this.x = this.t = x; this.v = 0; };
  Spring.prototype.step = function (dt) {
    if (RM) { var moving = this.x !== this.t; this.x = this.t; this.v = 0; return moving; }
    var w = Math.sqrt(this.k), c = 2 * this.z * w, n = Math.max(1, Math.ceil(dt / 0.006)), s = dt / n;
    for (var i = 0; i < n; i++) { var a = this.k * (this.t - this.x) - c * this.v; this.v += a * s; this.x += this.v * s; }
    if (Math.abs(this.t - this.x) < 0.005 && Math.abs(this.v) < 0.01) { this.x = this.t; this.v = 0; return false; }
    return true;
  };
  var LEAD = [420, 0.52], TRAIL = [150, 0.42], PRESS = [300, 0.36];

  function addRipple(list, x, y, amp) {
    if (RM) return;
    list.push({ x: x, y: y, born: performance.now(), amp: amp });
    if (list.length > 6) list.shift();
  }
  function ripplesAlive(list, now) {
    for (var i = list.length - 1; i >= 0; i--) if (now - list[i].born > 1700) list.splice(i, 1);
    return list.length > 0;
  }

  /* ---------- shaders ---------- */
  var VS = '#version 300 es\nin vec2 aP;void main(){gl_Position=vec4(aP,0.0,1.0);}';
  var FS = [
    '#version 300 es',
    'precision highp float;',
    'out vec4 o;',
    'uniform vec2 uRes; uniform float uDpr; uniform int uN;',
    'uniform vec4 uA[8]; uniform vec4 uB[8]; uniform vec4 uC[8];',
    'uniform float uK; uniform vec4 uR[6]; uniform vec2 uRot;',
    'uniform vec3 uZen, uWall, uKey, uWin, uShade, uFloor, uF0;',
    'uniform vec4 uMisc; uniform vec2 uCtr; uniform float uAlpha; uniform float uCeil;',
    'const float PI=3.14159265;',
    'float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.0,1.0);return t*t*(3.0-2.0*t);}',
    'float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.0-2.0*f);',
    ' return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),u.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),u.x),u.y);}',
    'float dot2(vec2 v){return dot(v,v);}',
    'float sdBox(vec2 p,vec2 hs,float r){r=min(r,min(hs.x,hs.y));vec2 q=abs(p)-hs+r;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r;}',
    'float sdCap(vec2 p,vec2 a,vec2 b,float r){vec2 pa=p-a,ba=b-a;float t=clamp(dot(pa,ba)/max(dot(ba,ba),1e-4),0.0,1.0);return length(pa-ba*t)-r;}',
    'float sdStar(vec2 p,float r,float n,float m){float an=PI/n;float en=PI/m;vec2 acs=vec2(cos(an),sin(an));vec2 ecs=vec2(cos(en),sin(en));',
    ' float bn=mod(atan(p.x,p.y+1e-7),2.0*an)-an;p=length(p)*vec2(cos(bn),abs(sin(bn)));p-=r*acs;p+=ecs*clamp(-dot(p,ecs),0.0,r*acs.y/ecs.y);return length(p)*sign(p.x);}',
    'float sdHeart(vec2 p){p.x=abs(p.x);if(p.y+p.x>1.0)return sqrt(dot2(p-vec2(0.25,0.75)))-sqrt(2.0)/4.0;',
    ' return sqrt(min(dot2(p-vec2(0.0,1.0)),dot2(p-0.5*max(p.x+p.y,0.0))))*sign(p.x-p.y);}',
    'float sdUneven(vec2 p,float r1,float r2,float hh){p.x=abs(p.x);float b=(r1-r2)/hh;float a=sqrt(1.0-b*b);float k=dot(p,vec2(-b,a));',
    ' if(k<0.0)return length(p)-r1;if(k>a*hh)return length(p-vec2(0.0,hh))-r2;return dot(p,vec2(a,b))-r1;}',
    'float blob(vec2 q,float R,float sd){float d=1e5;for(int j=0;j<5;j++){float fj=float(j);',
    ' float a=fj*1.2566+sd*0.37+hash(vec2(sd,fj))*0.9;float rr=R*(0.62+0.24*hash(vec2(fj,sd+1.3)));',
    ' vec2 c=R*(0.22+0.16*hash(vec2(sd+2.1,fj)))*vec2(cos(a),sin(a));float e=length(q-c)-rr;',
    ' if(j==0){d=e;}else{float k=R*0.9;float t=clamp(0.5+0.5*(e-d)/k,0.0,1.0);d=mix(e,d,t)-k*t*(1.0-t);}}return d;}',
    'float sdEll(vec2 p,vec2 r){float k0=length(p/r);float k1=length(p/(r*r));if(k1<1e-5)return -min(r.x,r.y);return k0*(k0-1.0)/k1;}',
    'float sdVesica(vec2 p,float r,float d){p=abs(p);float b=sqrt(max(r*r-d*d,0.0));return((p.y-b)*d>p.x*b)?length(p-vec2(0.0,b)):length(p-vec2(-d,0.0))-r;}',
    'float prim(int i,vec2 p){vec4 A=uA[i],B=uB[i],C=uC[i];',
    ' if(A.x>0.5&&A.x<1.5)return sdCap(p,A.yz,vec2(A.w,B.x),B.y);',
    ' vec2 q=p-A.yz;float c=cos(C.x),s=sin(C.x);q=vec2(c*q.x+s*q.y,-s*q.x+c*q.y);',
    ' float sd=uMisc.y+float(i)*7.31;',
    ' if(A.x<0.5)return sdBox(q,vec2(A.w,B.x),B.y);',
    ' if(A.x<2.5)return sdStar(q,A.w,B.x,B.y)-C.w;',
    ' if(A.x<3.5){vec2 hp=vec2(q.x,-q.y)/A.w+vec2(0.0,0.56);return sdHeart(hp)*A.w-C.w;}',
    ' if(A.x<4.5)return abs(blob(q,A.w,sd))-B.x;',
    ' if(A.x<5.5)return blob(q,A.w,sd);',
    ' if(A.x<6.5){vec2 dp=vec2(q.x,-q.y)+vec2(0.0,B.y*0.42);return sdUneven(dp,A.w,B.x,B.y);}',
    ' if(A.x<7.5)return sdEll(q,vec2(A.w,B.x));',
    ' if(A.x<8.5)return sdVesica(q,A.w,B.x);',
    ' return sdUneven(q,A.w,B.x,B.y);}',
    'vec4 scene(vec2 p){vec4 acc=vec4(1e5,1.0,10.0,0.0);',
    ' for(int i=0;i<8;i++){if(i>=uN)break;float d=prim(i,p);vec4 v=vec4(d,uB[i].z,uB[i].w,uC[i].y);',
    '  if(i==0){acc=v;}else if(uC[i].z>0.5){float ks=max(uK,0.01);float ts=clamp(0.5-0.5*(acc.x+d)/ks,0.0,1.0);acc.x=mix(acc.x,-d,ts)+ks*ts*(1.0-ts);}else{float k=max(uK,0.01);float t=clamp(0.5+0.5*(d-acc.x)/k,0.0,1.0);',
    '   acc=vec4(mix(d,acc.x,t)-k*t*(1.0-t),mix(v.y,acc.y,t),mix(v.z,acc.z,t),mix(v.w,acc.w,t));}}',
    ' return acc;}',
    'float heightAt(vec2 p,out float dOut){vec4 s=scene(p);',
    ' float d=s.x;if(uMisc.x>0.0)d+=uMisc.x*((vnoise(p*0.028+uMisc.y)-0.5)*2.0+0.45*(vnoise(p*0.066+uMisc.y*1.7)-0.5));',
    ' dOut=d;float depth=max(-d,0.0);float hgt;float x;',
    ' if(s.z<0.0){hgt=s.y*sqrt(depth*(-s.z));x=min(depth/10.0,1.0);}',
    ' else{float w=max(s.z,0.5);x=min(depth/w,1.0);hgt=sqrt(max(1.0-(1.0-x)*(1.0-x),0.0))*w*s.y;}',
    ' float lump=s.w*x*(1.0-x);if(lump>0.0)hgt+=lump*abs(s.z)*4.0*(vnoise(p*0.07+uMisc.y*3.1)-0.5);',
    // The sag saturates at under half the meniscus height, so very wide surfaces keep a level top.
    ' if(uMisc.z>0.0){vec2 c=p-uCtr;float mh=0.45*max(abs(s.z),1.0)*max(s.y,0.05);hgt-=x*mh*tanh(uMisc.z*dot(c,c)/mh);}',
    ' for(int j=0;j<6;j++){vec4 Q=uR[j];if(Q.w<=0.0)continue;float r=length(p-Q.xy);float t=Q.z;float f=t*240.0;',
    '  hgt+=Q.w*x*exp(-t*3.2)*(exp(-pow((r-f)/16.0,2.0))*cos((r-f)*0.38)-1.4*exp(-t*9.0)*exp(-r*r/260.0));}',
    ' return hgt;}',
    'vec3 room(vec3 r){float el=r.z;float az=atan(r.y,r.x+1e-7);',
    ' if(el<0.0){vec3 f=mix(uFloor*0.42,uShade,0.85*ss(-0.12,-0.75,el));return mix(uShade,f,ss(0.0,-0.08,el));}',
    ' vec3 c=mix(uShade,uWall*0.7,ss(0.02,0.34,el));',
    ' float bands=pow(0.5+0.5*sin(az*3.0+0.7),6.0);c=mix(c,uWall*2.3,bands*ss(0.06,0.3,el)*ss(0.8,0.55,el));',
    ' float bc=mod(az+2.6+PI,2.0*PI)-PI;c=mix(c,uKey*1.5,ss(0.08,0.0,abs(bc)-0.3)*ss(0.04,0.0,abs(el-0.2)-0.09));',
    ' float fl=ss(0.08,0.0,abs(az-0.95)-0.26)*ss(0.64,0.5,el);',
    ' fl+=ss(0.08,0.0,abs(az+2.35)-0.34)*ss(0.56,0.42,el);',
    ' fl+=ss(0.06,0.0,abs(az-2.9)-0.12)*ss(0.4,0.3,el);',
    ' c=mix(c,uShade,clamp(fl,0.0,1.0));',
    ' float wa=az+0.55;float win=ss(0.03,0.0,abs(wa)-0.42)*ss(0.02,0.0,abs(el-0.28)-0.17);',
    ' float u=(wa+0.42)/0.84;float mull=1.0-step(0.045,abs(fract(u*3.0+0.5)-0.5));mull=max(mull,1.0-step(0.012,abs(el-0.31)));',
    ' c=mix(c,uWin*2.4,win*(1.0-mull));',
    ' vec3 zen=uZen*uCeil*(0.92+0.3*r.x-0.12*r.y+0.22*ss(0.32,0.0,length(r.xy-vec2(0.16,0.12)))-0.1*ss(0.15,0.45,length(r.xy)));c=mix(c,zen,ss(0.62,0.9,el));',
    ' float ka=mod(az-2.1+PI,2.0*PI)-PI;float key=ss(0.06,0.0,abs(ka)-0.36)*ss(0.05,0.0,abs(el-0.58)-0.13);',
    ' c=mix(c,uKey*3.5,key);',
    ' float st=ss(0.03,0.0,abs(az+1.75)-0.045)*ss(0.05,0.0,abs(el-0.24)-0.19);',
    ' c=mix(c,uKey*2.2,st);',
    ' return c;}',
    'vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}',
    'void main(){vec2 p=vec2(gl_FragCoord.x/uDpr,uRes.y-gl_FragCoord.y/uDpr);',
    ' float d;float h0=heightAt(p,d);',
    ' float px=1.0/uDpr;',
    ' float sh=0.0;if(d>-px&&uMisc.w>0.0){float ds=scene(p-vec2(0.0,3.0)).x;sh=uMisc.w*(0.62*exp(-max(ds,0.0)/9.0)+0.38*exp(-max(d,0.0)/1.6));}',
    ' if(d>px){o=vec4(0.0,0.0,0.0,sh*uAlpha);return;}',
    ' float e=0.6;float dd;',
    ' float hx=heightAt(p+vec2(e,0.0),dd)-heightAt(p-vec2(e,0.0),dd);',
    ' float hy=heightAt(p+vec2(0.0,e),dd)-heightAt(p-vec2(0.0,e),dd);',
    ' vec3 n=normalize(vec3(-hx/(2.0*e),hy/(2.0*e),1.0));',
    ' vec3 I=normalize(vec3((p.x-uCtr.x),-(p.y-uCtr.y),-900.0));',
    ' vec3 rv=reflect(I,n);',
    ' float cy=cos(uRot.x),sy=sin(uRot.x);rv=vec3(cy*rv.x+sy*rv.z,rv.y,-sy*rv.x+cy*rv.z);',
    ' float cp=cos(uRot.y),sp=sin(uRot.y);rv=vec3(rv.x,cp*rv.y-sp*rv.z,sp*rv.y+cp*rv.z);',
    ' float ct=clamp(dot(n,-I),0.0,1.0);vec3 F=uF0+(1.0-uF0)*pow(1.0-ct,5.0);',
    ' vec3 col=room(rv)*F;',
    ' col=pow(aces(col),vec3(1.0/2.2));',
    ' float cov=clamp(0.5-d*uDpr,0.0,1.0);',
    ' vec4 m=vec4(col*cov,cov);o=(m+(1.0-cov)*vec4(0.0,0.0,0.0,sh))*uAlpha;}'
  ].join('\n');

  /* ---------- colours ---------- */
  function parseColor(s, fb) {
    s = (s || '').trim();
    var m;
    if (s[0] === '#') {
      var x = s.slice(1);
      if (x.length === 3 || x.length === 4) x = x.split('').map(function (c) { return c + c; }).join('');
      if (x.length >= 6) return [parseInt(x.slice(0, 2), 16) / 255, parseInt(x.slice(2, 4), 16) / 255, parseInt(x.slice(4, 6), 16) / 255, x.length === 8 ? parseInt(x.slice(6, 8), 16) / 255 : 1];
    }
    if ((m = s.match(/^rgba?\(([^)]+)\)$/))) {
      var p = m[1].split(/[\s,\/]+/).filter(Boolean).map(function (t, i) {
        var v = parseFloat(t), pc = t.slice(-1) === '%';
        return i < 3 ? (pc ? v / 100 : v / 255) : (pc ? v / 100 : v);
      });
      if (p.length >= 3 && !p.some(isNaN)) return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
    }
    return s ? (cssColor(s) || fb) : fb;
  }
  // Any other CSS colour (hsl, oklch, color(), names): let a 1px canvas resolve it to sRGB.
  var probe = null;
  function cssColor(s) {
    try {
      if (!probe) { var c = document.createElement('canvas'); c.width = c.height = 1; probe = c.getContext('2d', { willReadFrequently: true }); }
      var sentinel = 'rgba(1, 2, 3, 0.5)';
      probe.fillStyle = sentinel; probe.fillStyle = s;
      if (probe.fillStyle === sentinel) return null;
      probe.clearRect(0, 0, 1, 1); probe.fillRect(0, 0, 1, 1);
      var d = probe.getImageData(0, 0, 1, 1).data;
      return [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255];
    } catch (e) { return null; }
  }
  function lin(c) { return c.slice(0, 3).map(function (v) { return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); }
  function luma(c) { var l = lin(c); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; }

  function floorColor(el) {
    var n = el;
    while (n && n.nodeType === 1) {
      var c = parseColor(getComputedStyle(n).backgroundColor, null);
      if (c && c[3] > 0.5) return c;
      n = n.parentElement;
    }
    var root = getComputedStyle(document.documentElement).getPropertyValue('--ground');
    return parseColor(root, [0.9, 0.9, 0.88, 1]);
  }

  /* ---------- engine ---------- */
  var E = {
    ok: null, gl: null, cv: null, U: {}, items: [], raf: 0, last: 0,
    yaw: new Spring(RM ? 0 : 0.42, 28, 0.9), pitch: new Spring(RM ? 0 : -0.18, 28, 0.9),
    pointer: { x: -1e4, y: -1e4 }, theme: null,
    bufA: new Float32Array(32), bufB: new Float32Array(32), bufC: new Float32Array(32), bufR: new Float32Array(24)
  };

  function compile(gl, type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('Gallium shader:', gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  // Builds the shader program on E.gl. Called once, and again after the browser restores a lost context.
  function build(gl) {
    var vs = compile(gl, gl.VERTEX_SHADER, VS), fs = compile(gl, gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return false;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('Gallium link:', gl.getProgramInfoLog(pr)); return false; }
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'aP'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uRes', 'uDpr', 'uN', 'uA', 'uB', 'uC', 'uK', 'uR', 'uRot', 'uZen', 'uWall', 'uKey', 'uWin', 'uShade', 'uFloor', 'uF0', 'uMisc', 'uCtr', 'uAlpha', 'uCeil']
      .forEach(function (n) { E.U[n] = gl.getUniformLocation(pr, n); });
    gl.clearColor(0, 0, 0, 0);
    return true;
  }
  function init() {
    if (E.ok !== null) return !!E.ok;
    E.ok = false;
    try {
      var cv = document.createElement('canvas');
      var gl = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true, antialias: false, powerPreference: 'low-power' });
      if (!gl || !build(gl)) return false;
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); E.ok = false; E.lost = true; });
      cv.addEventListener('webglcontextrestored', function () {
        if (build(E.gl)) { E.ok = true; E.lost = false; E.items.forEach(function (it) { it.dirty = true; }); wake(); }
      });
      E.gl = gl; E.cv = cv; E.ok = true;
      setupGlobal();
    } catch (err) { console.warn('Gallium: WebGL2 unavailable', err); E.ok = false; }
    return E.ok;
  }


  function readTheme() {
    var cs = getComputedStyle(document.documentElement);
    function tok(n, fb) { return lin(parseColor(cs.getPropertyValue(n), fb)); }
    var ground = parseColor(cs.getPropertyValue('--ground'), [0.9, 0.9, 0.88, 1]);
    E.theme = {
      zen: tok('--env-zenith', [0.79, 0.79, 0.79, 1]), wall: tok('--env-wall', [0.45, 0.46, 0.48, 1]),
      key: tok('--env-key', [1, 0.97, 0.93, 1]), win: tok('--env-window', [0.9, 0.94, 1, 1]),
      shade: tok('--env-shade', [0.11, 0.12, 0.13, 1]),
      f0: { gallium: tok('--gallium-f0', [0.89, 0.89, 0.9, 1]), gilt: tok('--gilt-f0', [0.94, 0.79, 0.48, 1]) },
      dark: luma(ground) < 0.2
    };
    E.items.forEach(function (it) { it.floor = null; it.dirty = true; });
    wake();
  }

  function setupGlobal() {
    readTheme();
    var mo = new MutationObserver(readTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
    try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readTheme); } catch (e) {}
    window.addEventListener('pointermove', function (e) {
      E.pointer.x = e.clientX; E.pointer.y = e.clientY;
      if (RM || E.still || !E.items.length) return;
      var w = Math.max(1, window.innerWidth), hh = Math.max(1, window.innerHeight);
      E.yaw.t = (e.clientX / w - 0.5) * 0.64;
      E.pitch.t = (e.clientY / hh - 0.5) * 0.48;
      wake();
    }, { passive: true });
    (function watchDpr() {
      try {
        var mq = window.matchMedia('(resolution: ' + (window.devicePixelRatio || 1) + 'dppx)');
        mq.addEventListener('change', function () { E.items.forEach(function (it) { it.dirty = true; }); wake(); watchDpr(); }, { once: true });
      } catch (e) {}
    })();
    E.io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { var it = en.target.__gaItem; if (it) { it.visible = en.isIntersecting; if (it.visible) { it.dirty = true; wake(); } } });
    });
    E.ro = new ResizeObserver(function (ents) {
      ents.forEach(function (en) { var it = en.target.__gaItem; if (it) { it.dirty = true; if (it.model.onResize) it.model.onResize(); } });
      wake();
    });
  }

  function wake() { if (!E.raf && E.ok) E.raf = requestAnimationFrame(frame); }

  function frame(now) {
    E.raf = 0;
    var dt = E.last ? Math.min(0.05, (now - E.last) / 1000) : 1 / 60;
    E.last = now;
    var room = E.yaw.step(dt); room = E.pitch.step(dt) || room;
    var any = room;
    for (var i = 0; i < E.items.length; i++) {
      var it = E.items[i];
      if (!it.visible) continue;
      var act = it.model.step ? it.model.step(dt, now) : false;
      if (act || room || it.dirty) { draw(it, now); it.dirty = false; }
      any = any || act;
    }
    if (any) wake(); else E.last = 0;
  }

  function draw(it, now) {
    var gl = E.gl, U = E.U, m = it.model, host = it.host, cv = it.canvas;
    var w = host.offsetWidth, hh = host.offsetHeight;
    if (!w || !hh) return;
    var B = m.bleed || 20, W = w + 2 * B, H = hh + 2 * B;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (W * H * dpr * dpr > 1800000) dpr = Math.max(1, Math.sqrt(1800000 / (W * H)));
    var pw = Math.round(W * dpr), ph = Math.round(H * dpr);
    if (cv.width !== pw || cv.height !== ph) {
      cv.width = pw; cv.height = ph;
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      cv.style.left = cv.style.top = -B + 'px';
    }
    if (E.cv.width < pw || E.cv.height < ph) { E.cv.width = Math.max(E.cv.width, pw); E.cv.height = Math.max(E.cv.height, ph); }
    var sc = m.scene(w, hh, B, now);
    if (!sc) return;
    var prims = sc.prims, n = Math.min(prims.length, 8);
    var ctx = it.ctx || (it.ctx = cv.getContext('2d'));
    if (!n) { if (!it.empty) { ctx.clearRect(0, 0, cv.width, cv.height); it.empty = true; } return; }
    it.empty = false;
    for (var i = 0; i < n; i++) {
      var p = prims[i];
      for (var j = 0; j < 4; j++) { E.bufA[i * 4 + j] = p[j] || 0; E.bufB[i * 4 + j] = p[4 + j] || 0; E.bufC[i * 4 + j] = p[8 + j] || 0; }
    }
    E.bufR.fill(0);
    var rp = sc.ripples || [];
    for (var r = 0; r < Math.min(rp.length, 6); r++) {
      E.bufR[r * 4] = rp[r].x; E.bufR[r * 4 + 1] = rp[r].y; E.bufR[r * 4 + 2] = (now - rp[r].born) / 1000; E.bufR[r * 4 + 3] = rp[r].amp;
    }
    if (!it.floor || m.liveFloor) it.floor = lin(floorColor(m.floorEl ? m.floorEl() : host.parentElement || host));
    var T = E.theme;
    gl.viewport(0, 0, pw, ph);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uDpr, dpr); gl.uniform1i(U.uN, n);
    gl.uniform4fv(U.uA, E.bufA); gl.uniform4fv(U.uB, E.bufB); gl.uniform4fv(U.uC, E.bufC); gl.uniform4fv(U.uR, E.bufR);
    gl.uniform1f(U.uK, sc.k || 8);
    gl.uniform2f(U.uRot, E.yaw.x, E.pitch.x);
    gl.uniform3fv(U.uZen, T.zen); gl.uniform3fv(U.uWall, T.wall); gl.uniform3fv(U.uKey, T.key); gl.uniform3fv(U.uWin, T.win);
    gl.uniform3fv(U.uShade, T.shade);
    var fl = it.floor;
    if (sc.small) {
      // Small parts reflect a studio floor so their rim stays legible; tint (0 to 1) lets the real floor colour through.
      var tn = sc.tint || 0, base = it.floor;
      fl = T.wall.map(function (v, k) { var st = v * (T.dark ? 1.6 : 0.72); return st + (base[k] - st) * tn; });
    }
    else if (sc.studio && T.dark) fl = T.wall.map(function (v) { return v * 2.2; });
    gl.uniform3fv(U.uFloor, fl);
    gl.uniform3fv(U.uF0, T.f0[sc.alloy] || T.f0.gallium);
    gl.uniform4f(U.uMisc, sc.wobble || 0, sc.seed || 0, sc.sag || 0, (sc.shadow == null ? 1 : sc.shadow) * (T.dark ? 0.62 : 0.3));
    gl.uniform2f(U.uCtr, sc.center ? sc.center[0] : W / 2, sc.center ? sc.center[1] : H / 2);
    gl.uniform1f(U.uAlpha, sc.alpha == null ? 1 : sc.alpha);
    var ceil = sc.ceiling || (sc.small ? [1.25, 3] : null);
    gl.uniform1f(U.uCeil, ceil ? (T.dark ? ceil[1] : ceil[0]) : 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctx.clearRect(0, 0, pw, ph);
    ctx.drawImage(E.cv, 0, E.cv.height - ph, pw, ph, 0, 0, pw, ph);
  }

  function add(it) { E.items.push(it); it.host.__gaItem = it; it.visible = true; it.dirty = true; E.io.observe(it.host); E.ro.observe(it.host); wake(); }
  function remove(it) { var i = E.items.indexOf(it); if (i >= 0) E.items.splice(i, 1); E.io.unobserve(it.host); E.ro.unobserve(it.host); delete it.host.__gaItem; }

  /* ---------- hooks ---------- */
  function useConst(fn) { return R.useState(fn)[0]; }
  function useLatest(v) { var r = R.useRef(v); r.current = v; return r; }
  // Registers a component's model with the renderer. deps are the props that change how it looks: when one changes,
  // the surface redraws even if nothing is animating (refloor also re-reads the floor colour).
  function useMetal(hostRef, canvasRef, model, deps, refloor) {
    var st = R.useState(true), live = st[0], setLive = st[1];
    R.useEffect(function () {
      if (!init()) { setLive(false); return; }
      var it = { host: hostRef.current, canvas: canvasRef.current, model: model };
      model.wake = function (rf) { if (rf) it.floor = null; it.dirty = true; wake(); };
      add(it);
      return function () { remove(it); model.wake = null; };
    }, []);
    var first = R.useRef(true);
    R.useEffect(function () {
      if (first.current) { first.current = false; return; }
      model.wake && model.wake(refloor);
    }, deps || []);
    return live;
  }
  // True while the renderer can animate this component (false in the flat fallback and during a lost context).
  function animating(live) { return live && E.ok; }
  function metalCanvas(ref) { return h('canvas', { ref: ref, className: 'ga-metal', 'aria-hidden': true }); }
  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(' '); }
  // A pointer position in the element's own CSS pixels, correct under ancestor transforms such as scale().
  function localPoint(el, e) {
    var r = el.getBoundingClientRect(), sx = el.offsetWidth ? r.width / el.offsetWidth : 1, sy = el.offsetHeight ? r.height / el.offsetHeight : 1;
    return [(e.clientX - r.left) / (sx || 1), (e.clientY - r.top) / (sy || 1)];
  }
  function omit(o, keys) { var r = {}; for (var k in o) if (keys.indexOf(k) < 0) r[k] = o[k]; return r; }
  function rnd(seed) { var s = seed % 2147483647; if (s <= 0) s += 2147483646; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  var seedCounter = 1;

  /* ---------- Button ---------- */
  function QuietButton(p) {
    return h('button', Object.assign(omit(p, ['variant', 'size', 'alloy', 'shape', 'className', 'children']), {
      type: p.type || 'button', className: cx('ga-btn', 'ga-btn--quiet', 'ga-btn--' + (p.size || 'md'), p.className)
    }), h('span', { className: 'ga-btn__label' }, p.children));
  }
  function MetalButton(p) {
    var host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
    var M = useConst(function () {
      var M = {
        bleed: 22, spread: new Spring(0, PRESS[0], PRESS[1]), swell: new Spring(1, 220, 0.5), rip: [], seed: (seedCounter++ * 13.7) % 97,
        step: function (dt, now) { var a = M.spread.step(dt), b = M.swell.step(dt), c = ripplesAlive(M.rip, now); return a || b || c; },
        scene: function (w, hh, B) {
          var q = pr.current, s = M.spread.x, x = B + w / 2, y = B + hh / 2, r = q.shape === 'rect' ? 14 : hh / 2;
          return {
            prims: [[0, x, y, w / 2 + s, hh / 2 + s * 0.5, r + s * 0.5, 0.95 * M.swell.x, 12, 0, 0.18, 0, 0]],
            k: 8, ripples: M.rip, wobble: 0.9, seed: M.seed, sag: 0.00022, center: [x, y], alpha: q.disabled ? 0.45 : 1, alloy: q.alloy
          };
        }
      };
      return M;
    });
    var live = useMetal(host, cvs, M, [p.disabled, p.alloy, p.shape]);
    function local(e) { var l = localPoint(host.current, e); return [l[0] + M.bleed, l[1] + M.bleed]; }
    function press(x, y) { addRipple(M.rip, x, y, 2.4); M.spread.t = 2.6; M.wake && M.wake(); }
    function release() { M.spread.t = 0; M.wake && M.wake(); }
    var rest = omit(p, ['variant', 'size', 'alloy', 'shape', 'className', 'children', 'onPointerDown', 'onPointerUp', 'onPointerLeave', 'onPointerEnter', 'onPointerCancel', 'onKeyDown', 'onKeyUp', 'onBlur']);
    return h('button', Object.assign(rest, {
      ref: host, type: p.type || 'button',
      className: cx('ga-btn', 'ga-btn--liquid', 'ga-btn--' + (p.size || 'md'), p.shape === 'rect' && 'ga-btn--rect', p.shape === 'circle' && 'ga-btn--circle', !live && 'ga-flat', p.className),
      onPointerDown: function (e) { if (!p.disabled) { var l = local(e); press(l[0], l[1]); } p.onPointerDown && p.onPointerDown(e); },
      onPointerUp: function (e) { release(); p.onPointerUp && p.onPointerUp(e); },
      onPointerCancel: function (e) { release(); M.swell.t = 1; p.onPointerCancel && p.onPointerCancel(e); },
      onPointerLeave: function (e) { release(); M.swell.t = 1; M.wake && M.wake(); p.onPointerLeave && p.onPointerLeave(e); },
      onBlur: function (e) { release(); p.onBlur && p.onBlur(e); },
      onPointerEnter: function (e) { if (!p.disabled) { M.swell.t = 1.14; M.wake && M.wake(); } p.onPointerEnter && p.onPointerEnter(e); },
      onKeyDown: function (e) { if (!p.disabled && !e.repeat && (e.key === 'Enter' || e.key === ' ')) { var el = host.current; press(M.bleed + el.offsetWidth / 2, M.bleed + el.offsetHeight / 2); } p.onKeyDown && p.onKeyDown(e); },
      onKeyUp: function (e) { release(); p.onKeyUp && p.onKeyUp(e); }
    }), metalCanvas(cvs), h('span', { className: 'ga-btn__label' }, p.children));
  }
  function Button(p) { return (p.variant === 'quiet') ? h(QuietButton, p) : h(MetalButton, p); }

  /* ---------- Toggle ---------- */
  function Toggle(p) {
    var ctrl = p.checked !== undefined;
    var st = R.useState(!!p.defaultChecked);
    var on = ctrl ? !!p.checked : st[0];
    var host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
    var M = useConst(function () {
      var x0 = 16, x1 = 40;
      var M = {
        bleed: 18, liveFloor: true, x0: x0, x1: x1, on: on, pressed: false, rip: [], seed: (seedCounter++ * 7.1) % 91,
        L: new Spring(on ? x1 : x0, LEAD[0], LEAD[1]), Rr: new Spring(on ? x1 : x0, TRAIL[0], TRAIL[1]),
        floorEl: function () { return host.current; },
        aim: function (dirChanged) {
          var e = M.pressed ? 7 : 0;
          if (dirChanged) {
            if (M.on) { M.Rr.set(LEAD[0], LEAD[1]); M.L.set(TRAIL[0], TRAIL[1]); } else { M.L.set(LEAD[0], LEAD[1]); M.Rr.set(TRAIL[0], TRAIL[1]); }
          }
          if (M.on) { M.L.t = M.x1 - e; M.Rr.t = M.x1; } else { M.L.t = M.x0; M.Rr.t = M.x0 + e; }
          M.wake && M.wake();
        },
        step: function (dt, now) { var a = M.L.step(dt), b = M.Rr.step(dt), c = ripplesAlive(M.rip, now); return a || b || c; },
        scene: function (w, hh, B) {
          var l = Math.min(M.L.x, M.Rr.x), r = Math.max(M.L.x, M.Rr.x), len = r - l, y = B + hh / 2;
          var thin = 1 / (1 + len / 24 * 0.55);
          return {
            prims: [[1, B + l, y, B + r, y, 12, 1.0 * thin, 12, 0, 0, 0, 0]],
            k: 6, ripples: M.rip, wobble: 0.25, seed: M.seed, center: [B + (l + r) / 2, y], shadow: 0.9, alpha: pr.current.disabled ? 0.45 : 1
          };
        }
      };
      return M;
    });
    if (M.on !== on) { M.on = on; M.aim(true); }
    var live = useMetal(host, cvs, M, [p.disabled]);
    function flip() {
      if (p.disabled) return;
      var v = !on;
      if (!ctrl) st[1](v);
      p.onChange && p.onChange(v);
    }
    function setPressed(v) { if (p.disabled) return; M.pressed = v; M.aim(false); }
    return h('button', {
      type: 'button', role: 'switch', 'aria-checked': on, disabled: p.disabled, id: p.id,
      'aria-label': p.children ? undefined : p['aria-label'],
      className: cx('ga-toggle', on && 'is-on', p.className),
      onClick: flip,
      onPointerDown: function () { setPressed(true); addRipple(M.rip, M.bleed + (on ? M.x1 : M.x0), M.bleed + 16, 1.2); },
      onPointerUp: function () { setPressed(false); }, onPointerLeave: function () { setPressed(false); },
      onPointerCancel: function () { setPressed(false); }, onBlur: function () { setPressed(false); }
    },
      h('span', { ref: host, className: cx('ga-toggle__track', !live && 'ga-flat') }, metalCanvas(cvs)),
      p.children ? h('span', { className: 'ga-toggle__label' }, p.children) : null
    );
  }

  /* ---------- Segmented ---------- */
  function normOpts(o) { return (o || []).map(function (x) { return typeof x === 'string' ? { value: x, label: x } : x; }); }
  function Segmented(p) {
    var opts = normOpts(p.options);
    var ctrl = p.value !== undefined;
    var st = R.useState(p.defaultValue !== undefined ? p.defaultValue : (opts[0] && opts[0].value));
    var val = ctrl ? p.value : st[0];
    var idx = Math.max(0, opts.findIndex(function (o) { return o.value === val; }));
    var host = R.useRef(null), cvs = R.useRef(null), btns = R.useRef([]), pr = useLatest(p);
    var M = useConst(function () {
      var M = {
        bleed: 18, rip: [], seed: (seedCounter++ * 5.3) % 89, idx: -1, cy: 22, r: 18, rest: 1,
        L: new Spring(0, LEAD[0], LEAD[1]), Rr: new Spring(0, TRAIL[0], TRAIL[1]),
        measure: function (snap) {
          var b = btns.current[M.idx]; if (!b) return;
          M.r = b.offsetHeight / 2; M.cy = b.offsetTop + M.r;
          var l = b.offsetLeft + M.r, r = b.offsetLeft + b.offsetWidth - M.r;
          M.rest = Math.max(1, r - l);
          if (snap) { M.L.snap(l); M.Rr.snap(r); }
          else {
            if (l > M.L.x) { M.Rr.set(LEAD[0], LEAD[1]); M.L.set(TRAIL[0], TRAIL[1]); } else { M.L.set(LEAD[0], LEAD[1]); M.Rr.set(TRAIL[0], TRAIL[1]); }
            M.L.t = l; M.Rr.t = r;
          }
          M.wake && M.wake();
        },
        onResize: function () { M.measure(true); },
        step: function (dt, now) { var a = M.L.step(dt), b = M.Rr.step(dt), c = ripplesAlive(M.rip, now); return a || b || c; },
        scene: function (w, hh, B) {
          var l = M.L.x, r = Math.max(M.Rr.x, l), len = r - l + 2 * M.r, rest = M.rest + 2 * M.r;
          var thin = Math.sqrt(Math.min(1, rest / Math.max(len, 1)));
          return {
            prims: [[1, B + l, B + M.cy, B + r, B + M.cy, M.r, 0.9 * Math.max(0.55, thin), 12, 0, 0.1, 0, 0]],
            k: 6, ripples: M.rip, wobble: 0.5, seed: M.seed, sag: 0.0002, center: [B + (l + r) / 2, B + M.cy], shadow: 0.8
          };
        }
      };
      return M;
    });
    R.useLayoutEffect(function () {
      var first = M.idx < 0;
      if (M.idx !== idx || first) { M.idx = idx; M.measure(first); }
    });
    var live = useMetal(host, cvs, M);
    function choose(i, focus) {
      var o = opts[i]; if (!o || o.disabled) return;
      if (!ctrl) st[1](o.value);
      p.onChange && p.onChange(o.value);
      if (focus && btns.current[i]) btns.current[i].focus();
    }
    // The next enabled option from `from` in direction d, wrapping; -1 when none is enabled.
    function next(from, d) {
      var n = opts.length;
      for (var k = 1; k <= n; k++) { var i = ((from + d * k) % n + n) % n; if (!opts[i].disabled) return i; }
      return -1;
    }
    function onKey(e) {
      var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0, to = -1;
      if (e.key === 'Home') to = next(-1, 1);
      else if (e.key === 'End') to = next(opts.length, -1);
      else if (d) to = next(idx, d);
      else return;
      e.preventDefault();
      if (to >= 0) choose(to, true);
    }
    return h('div', {
      ref: host, role: 'radiogroup', 'aria-label': p['aria-label'], onKeyDown: onKey,
      className: cx('ga-seg', !live && 'ga-flat', p.size === 'sm' && 'ga-seg--sm', p.className)
    }, metalCanvas(cvs), opts.map(function (o, i) {
      var sel = i === idx;
      return h('button', {
        key: String(o.value), type: 'button', role: 'radio', 'aria-checked': sel, tabIndex: sel ? 0 : -1, disabled: o.disabled,
        ref: function (el) { btns.current[i] = el; },
        className: cx('ga-seg__opt', sel && 'is-selected'),
        onPointerDown: function (e) { var l = localPoint(host.current, e); addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, sel ? 1.6 : 0.9); M.wake && M.wake(); },
        onClick: function () { choose(i, false); }
      }, o.label);
    }));
  }

  /* ---------- Slider ---------- */
  function Slider(p) {
    var min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max, step = p.step == null ? 1 : p.step;
    var ctrl = p.value !== undefined;
    var st = R.useState(p.defaultValue == null ? min : p.defaultValue);
    var v = ctrl ? p.value : st[0];
    var frac = max > min ? Math.max(0, Math.min(1, (v - min) / (max - min))) : 0;
    var id = R.useId ? R.useId() : 'ga-sl';
    var host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
    var M = useConst(function () {
      var M = {
        bleed: 18, rip: [], seed: (seedCounter++ * 3.9) % 83, r: 11, frac: frac, first: true,
        lead: new Spring(0, 560, 0.55), trail: new Spring(0, 170, 0.44),
        target: function (w) { return M.r + (w - 2 * M.r) * M.frac; },
        aim: function () {
          var el = host.current; if (!el) return;
          var x = M.target(el.offsetWidth);
          if (M.first) { M.lead.snap(x); M.trail.snap(x); M.first = false; } else { M.lead.t = x; M.trail.t = x; }
          M.wake && M.wake();
        },
        onResize: function () { M.first = true; M.aim(); },
        step: function (dt, now) { var a = M.lead.step(dt), b = M.trail.step(dt), c = ripplesAlive(M.rip, now); return a || b || c; },
        scene: function (w, hh, B) {
          var y = B + hh / 2, a = Math.min(M.lead.x, M.trail.x), b = Math.max(M.lead.x, M.trail.x);
          var thin = 1 / (1 + (b - a) / 22 * 0.5);
          var prims = [[1, B + a, y, B + b, y, M.r, 1.0 * thin, M.r, 0, 0, 0, 0]];
          if (a > M.r + 1) prims.push([1, B + M.r * 0.6, y, B + a, y, 3.2, 0.95, 3.2, 0, 0, 0, 0]);
          return { prims: prims, k: 7, ripples: M.rip, wobble: 0.15, seed: M.seed, center: [B + (a + b) / 2, y], shadow: 0.9, alpha: pr.current.disabled ? 0.45 : 1 };
        }
      };
      return M;
    });
    R.useLayoutEffect(function () { if (M.first || M.frac !== frac) { M.frac = frac; M.aim(); } }, [frac]);
    var live = useMetal(host, cvs, M, [p.disabled]);
    function onChange(e) {
      var nv = parseFloat(e.target.value);
      if (!ctrl) st[1](nv);
      p.onChange && p.onChange(nv);
    }
    var shown = p.format ? p.format(v) : String(v);
    return h('div', { className: cx('ga-slider', p.className) },
      p.label ? h('div', { className: 'ga-slider__head' },
        h('label', { htmlFor: id, className: 'ga-slider__label' }, p.label),
        h('output', { htmlFor: id, className: 'ga-slider__value' }, shown)) : null,
      h('div', { ref: host, className: cx('ga-slider__rail', !live && 'ga-flat'), style: { '--ga-p': frac } },
        h('div', { className: 'ga-slider__groove' }),
        metalCanvas(cvs),
        h('input', {
          id: id, type: 'range', min: min, max: max, step: step, value: v, disabled: p.disabled,
          'aria-label': p.label ? undefined : p['aria-label'], 'aria-valuetext': p.format ? shown : undefined,
          className: 'ga-slider__input', onChange: onChange,
          onPointerDown: function (e) {
            var el = host.current, l = localPoint(el, e);
            addRipple(M.rip, M.bleed + Math.max(M.r, Math.min(el.offsetWidth - M.r, l[0])), M.bleed + el.offsetHeight / 2, 1.3); M.wake && M.wake();
          }
        }),
        h('span', { className: 'ga-slider__ring', 'aria-hidden': true })
      )
    );
  }

  /* ---------- Pool ---------- */
  function Pool(p) {
    var host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
    var M = useConst(function () {
      var auto = seedCounter++ * 101 + 7;
      var M = {
        bleed: 34, rip: [], seed: 0, drops: null, w: 0, h: 0,
        layout: function (w, hh) {
          var seed = pr.current.seed != null ? pr.current.seed : auto;
          M.seed = seed % 97;
          var rand = rnd(seed * 9301 + 49297), n = Math.max(0, Math.min(6, pr.current.droplets == null ? 3 : pr.current.droplets));
          M.drops = [];
          for (var i = 0; i < n; i++) {
            var side = Math.floor(rand() * 4), t = 0.15 + rand() * 0.7, r = 4 + rand() * 9, gap = rand() < 0.45 ? -r * 0.35 : 3 + rand() * 9;
            var x, y;
            if (side === 0) { x = t * w; y = -gap - r; } else if (side === 1) { x = w + gap + r; y = t * hh; }
            else if (side === 2) { x = t * w; y = hh + gap + r; } else { x = -gap - r; y = t * hh; }
            M.drops.push({ x: x, y: y, r: r, dx: new Spring(0, 90, 0.35), dy: new Spring(0, 90, 0.35) });
          }
          M.w = w; M.h = hh;
        },
        onResize: function () { M.drops = null; },
        step: function (dt, now) {
          var act = ripplesAlive(M.rip, now);
          if (M.drops && host.current && !RM) {
            var rc = M.rect && now - M.rectAt < 250 ? M.rect : (M.rect = host.current.getBoundingClientRect(), M.rectAt = now, M.rect);
            for (var i = 0; i < M.drops.length; i++) {
              var d = M.drops[i], px = E.pointer.x - rc.left - d.x, py = E.pointer.y - rc.top - d.y, dist = Math.hypot(px, py);
              var pull = dist < 90 ? (1 - dist / 90) * 9 : 0;
              d.dx.t = dist > 0 ? px / dist * pull : 0; d.dy.t = dist > 0 ? py / dist * pull : 0;
              act = d.dx.step(dt) || act; act = d.dy.step(dt) || act;
            }
          }
          return act;
        },
        scene: function (w, hh, B) {
          if (!M.drops || M.w !== w || M.h !== hh) M.layout(w, hh);
          var q = pr.current;
          var prims = [[0, B + w / 2, B + hh / 2, w / 2, hh / 2, 28, 0.85, 16, 0, 0.16, 0, 0]];
          M.drops.forEach(function (d) {
            var x = B + d.x + d.dx.x, y = B + d.y + d.dy.x;
            prims.push([1, x, y, x, y, d.r, 1.0, d.r, 0, 0, 0, 0]);
          });
          return { prims: prims, k: 10, ripples: M.rip, wobble: 1.5, seed: M.seed, sag: 0.00006, center: [B + w / 2, B + hh / 2], alloy: q.alloy };
        }
      };
      return M;
    });
    R.useEffect(function () { M.drops = null; }, [p.seed, p.droplets]);
    var live = useMetal(host, cvs, M, [p.alloy, p.seed, p.droplets]);
    var rest = omit(p, ['children', 'className', 'droplets', 'alloy', 'seed', 'as', 'onPointerDown']);
    return h(p.as || 'div', Object.assign(rest, {
      ref: host, className: cx('ga-pool', !live && 'ga-flat', p.className),
      onPointerDown: function (e) { var l = localPoint(host.current, e); addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, 1.6); M.wake && M.wake(); p.onPointerDown && p.onPointerDown(e); }
    }), metalCanvas(cvs), h('div', { className: 'ga-pool__content' }, p.children));
  }

  /* ---------- Glyph ---------- */
  // Glyph shapes. Each returns { prims, k }: primitives relative to the glyph centre, joined by a smooth union of radius k.
  // A primitive is [type, x, y, a, b, c, height, meniscus, rotation, lumps, subtract, round]; a negative meniscus inflates.
  function dirOf(a) { return [-Math.sin(a), Math.cos(a)]; }
  function one(pr, k) { return { prims: [pr], k: k || 4 }; }
  function vesica(L, W) { var r = (W + L * L / W) / 2; return [r, r - W]; }
  var SHAPES = {
    sparkle: function (s, q) { return one([2, 0, 0, s * 0.47, 4, 2.25, 0.85, -s * 0.5, q.rotate || 0, 0, 0, s * 0.02]); },
    star: function (s, q) { var n = q.points || 6; return one([2, 0, 0, s * 0.47, n, n > 5 ? 2.7 : 2.4, 0.85, -s * 0.5, q.rotate || 0, 0, 0, s * 0.02]); },
    burst: function (s, q) { return one([2, 0, 0, s * 0.48, 8, 3.1, 0.85, -s * 0.5, (q.rotate || 0) + Math.PI / 8, 0, 0, s * 0.012]); },
    heart: function (s, q) { return one([3, 0, 0, s * 0.62, 0, 0, 0.85, -s * 0.42, q.rotate || 0, 0, 0, s * 0.01]); },
    blob: function (s, q) { return one([5, 0, 0, s * 0.34, 0, 0, 1.1, -s * 0.6, q.rotate || 0, 0.3, 0, 0]); },
    ring: function (s, q) { return one([4, 0, 0, s * 0.3, s * 0.12, 0, 0.85, -s * 0.3, q.rotate || 0, 0.2, 0, 0]); },
    drop: function (s, q) { return one([6, 0, 0, s * 0.25, s * 0.07, s * 0.46, 0.85, -s * 0.4, q.rotate || 0, 0, 0, 0]); },
    twinkle: function (s, q) {
      var r = q.rotate || 0, prims = [];
      for (var i = 0; i < 4; i++) prims.push([9, 0, 0, s * 0.1, s * 0.012, s * 0.45, 0.85, -s * 0.32, r + i * Math.PI / 2, 0, 0, 0]);
      return { prims: prims, k: s * 0.11 };
    },
    petals: function (s, q) {
      var r = (q.rotate || 0) + Math.PI / 4, prims = [];
      for (var i = 0; i < 4; i++) { var a = r + i * Math.PI / 2, d = dirOf(a); prims.push([7, d[0] * s * 0.21, d[1] * s * 0.21, s * 0.15, s * 0.24, 0, 0.85, -s * 0.34, a, 0, 0, 0]); }
      return { prims: prims, k: s * 0.05 };
    },
    trefoil: function (s, q) {
      var r = (q.rotate || 0) + Math.PI, v = vesica(s * 0.25, s * 0.125), prims = [];
      for (var i = 0; i < 3; i++) { var a = r + i * 2 * Math.PI / 3, d = dirOf(a); prims.push([8, d[0] * s * 0.2, d[1] * s * 0.2, v[0], v[1], 0, 0.85, -s * 0.34, a, 0, 0, 0]); }
      return { prims: prims, k: s * 0.07 };
    },
    chevron: function (s, q) {
      var r = q.rotate || 0, j = dirOf(r), jx = j[0] * s * 0.12, jy = j[1] * s * 0.12;
      return { prims: [
        [9, jx, jy, s * 0.15, s * 0.09, s * 0.44, 0.85, -s * 0.36, r + 2.29, 0, 0, 0],
        [9, jx, jy, s * 0.15, s * 0.09, s * 0.44, 0.85, -s * 0.36, r - 2.29, 0, 0, 0]
      ], k: s * 0.06 };
    },
    knot: function (s, q) {
      var r = q.rotate || 0, c = Math.cos(r), sn = Math.sin(r), hx = s * 0.07, hy = -s * 0.05;
      return { prims: [
        [5, 0, 0, s * 0.36, 0, 0, 0.85, -s * 0.36, r, 0.25, 0, 0],
        [7, c * hx - sn * hy, sn * hx + c * hy, s * 0.1, s * 0.15, 0, 0.85, -s * 0.36, r + 0.5, 0, 1, 0]
      ], k: s * 0.07 };
    }
  };

  function Glyph(p) {
    var host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
    var size = p.size || 64;
    var M = useConst(function () {
      var M = {
        bleed: 16, rip: [], seed: p.seed != null ? p.seed : (seedCounter++ * 17.3) % 79, squash: new Spring(1, 260, 0.3),
        step: function (dt, now) { var a = M.squash.step(dt), b = ripplesAlive(M.rip, now); return a || b; },
        scene: function (w, hh, B) {
          var q = pr.current, f = SHAPES[q.shape] || SHAPES.sparkle, s = Math.min(w, hh) * M.squash.x;
          var g = f(s, q), cx0 = B + w / 2, cy0 = B + hh / 2;
          var prims = g.prims.map(function (pp) { var c = pp.slice(); c[1] += cx0; c[2] += cy0; return c; });
          return { prims: prims, k: g.k, ripples: M.rip, wobble: 0, seed: q.seed != null ? q.seed : M.seed, center: [B + w / 2, B + hh / 2], alloy: q.alloy, shadow: 0.8, ceiling: [1.1, 3.4], studio: true };
        }
      };
      return M;
    });
    var live = useMetal(host, cvs, M, [p.shape, p.points, p.rotate, p.alloy, p.seed]);
    var label = p.label;
    return h('span', {
      ref: host, className: cx('ga-glyph', !live && 'ga-flat', p.className),
      role: label ? 'img' : undefined, 'aria-label': label || undefined, 'aria-hidden': label ? undefined : true,
      style: Object.assign({ width: size, height: size }, p.style),
      onPointerEnter: function () { M.squash.t = 1.06; M.wake && M.wake(); },
      onPointerLeave: function () { M.squash.t = 1; M.wake && M.wake(); },
      onPointerDown: function (e) { var l = localPoint(host.current, e); addRipple(M.rip, l[0] + M.bleed, l[1] + M.bleed, 1.2); M.squash.v -= 1.2; M.wake && M.wake(); }
    }, metalCanvas(cvs));
  }

  /* ---------- Badge ---------- */
  function Badge(p) {
    var host = R.useRef(null), cvs = R.useRef(null);
    var M = useConst(function () {
      return {
        bleed: 8, seed: (seedCounter++ * 2.7) % 71,
        floorEl: function () { return host.current && host.current.parentElement; },
        scene: function (w, hh, B) { var x = B + w / 2, y = B + hh / 2; return { prims: [[1, x, y, x, y, w / 2, 1, w / 2, 0, 0, 0, 0]], k: 1, center: [x, y], shadow: 0.7, small: true, tint: 0.6 }; }
      };
    });
    var tone = p.tone || 'neutral';
    var live = useMetal(host, cvs, M, [tone], true);
    return h('span', { className: cx('ga-badge', 'ga-badge--' + tone, p.className) },
      h('span', { ref: host, className: cx('ga-badge__bead', !live && 'ga-flat'), 'aria-hidden': true }, metalCanvas(cvs)),
      p.children);
  }

  /* ---------- TextField (matte) ---------- */
  function TextField(p) {
    var auto = R.useId ? R.useId() : 'ga-tf';
    var id = p.id || auto, note = p.error || p.hint;
    var rest = omit(p, ['label', 'hint', 'error', 'className', 'id']);
    return h('div', { className: cx('ga-field', p.error && 'is-error', p.className) },
      h('label', { htmlFor: id, className: 'ga-field__label' }, p.label),
      h('input', Object.assign({ type: 'text' }, rest, {
        id: id, className: 'ga-field__input', 'aria-invalid': p.error ? true : undefined, 'aria-describedby': note ? id + '-note' : undefined
      })),
      note ? h('p', { id: id + '-note', className: 'ga-field__note' }, note) : null);
  }

  /* ---------- Checkbox ---------- */
  // The check mark is a thread of gallium that pours along its stroke (A to B, then B to C) and drains back on uncheck.
  function Checkbox(p) {
    var ctrl = p.checked !== undefined;
    var st = R.useState(!!p.defaultChecked);
    var on = ctrl ? !!p.checked : st[0];
    var ind = !!p.indeterminate;
    var host = R.useRef(null), cvs = R.useRef(null), inp = R.useRef(null), pr = useLatest(p);
    var M = useConst(function () {
      var M = {
        bleed: 10, on: on, ind: ind, rip: [], seed: (seedCounter++ * 4.1) % 67,
        prog: new Spring(on || ind ? 1 : 0, 150, 0.7), swell: new Spring(1, 300, 0.28),
        floorEl: function () { return host.current; },
        step: function (dt, now) { var a = M.prog.step(dt), b = M.swell.step(dt), c = ripplesAlive(M.rip, now); return a || b || c; },
        scene: function (w, hh, B) {
          var q = pr.current, k = Math.max(0, Math.min(1, M.prog.x)), s = w / 24, r = 2.9 * s, ht = 1.05 * M.swell.x;
          var base = { k: 1.6 * s, ripples: M.rip, seed: M.seed, center: [B + w / 2, B + hh / 2], shadow: 0.5, small: true, alpha: q.disabled ? 0.45 : 1 };
          if (k < 0.01) { base.prims = []; return base; }
          if (M.ind) {
            var half = 6 * s * k;
            base.prims = [[1, B + 12 * s - half, B + 12 * s, B + 12 * s + half, B + 12 * s, r, ht, r, 0, 0, 0, 0]];
            return base;
          }
          var A = [6.4 * s, 12.6 * s], P = [10.2 * s, 16.4 * s], C = [17.8 * s, 8 * s];
          var L1 = Math.hypot(P[0] - A[0], P[1] - A[1]), L2 = Math.hypot(C[0] - P[0], C[1] - P[1]), len = k * (L1 + L2);
          var f1 = Math.min(1, len / L1);
          var prims = [[1, B + A[0], B + A[1], B + A[0] + (P[0] - A[0]) * f1, B + A[1] + (P[1] - A[1]) * f1, r, ht, r, 0, 0, 0, 0]];
          if (len > L1) {
            var f2 = (len - L1) / L2;
            prims.push([1, B + P[0], B + P[1], B + P[0] + (C[0] - P[0]) * f2, B + P[1] + (C[1] - P[1]) * f2, r, ht, r, 0, 0, 0, 0]);
          }
          base.prims = prims;
          return base;
        }
      };
      return M;
    });
    if (M.on !== on || M.ind !== ind) {
      var filled = on || ind;
      M.on = on; M.ind = ind; M.prog.t = filled ? 1 : 0;
      if (filled) M.swell.v += 1.6;
      M.wake && M.wake();
    }
    R.useEffect(function () { if (inp.current) inp.current.indeterminate = ind; }, [ind]);
    var live = useMetal(host, cvs, M, [p.disabled]);
    return h('label', { className: cx('ga-check', p.disabled && 'is-disabled', p.className) },
      h('span', { ref: host, className: cx('ga-check__box', (on || ind) && 'is-on', !live && 'ga-flat') },
        metalCanvas(cvs),
        h('input', {
          ref: inp, type: 'checkbox', className: 'ga-check__input', checked: on, disabled: p.disabled, name: p.name, value: p.value, id: p.id,
          'aria-label': p.children ? undefined : p['aria-label'],
          onChange: function (e) { var v = e.target.checked; if (!ctrl) st[1](v); p.onChange && p.onChange(v); },
          onPointerDown: function () { addRipple(M.rip, M.bleed + 12, M.bleed + 12, 0.8); M.wake && M.wake(); }
        })),
      p.children ? h('span', { className: 'ga-check__label' }, p.children) : null);
  }

  /* ---------- RadioGroup ---------- */
  // One bead for the whole group. Its two ends are on lead and trail springs, so it stretches as it rolls from well to well.
  function RadioGroup(p) {
    var opts = normOpts(p.options);
    var ctrl = p.value !== undefined;
    var st = R.useState(p.defaultValue);
    var val = ctrl ? p.value : st[0];
    var idx = opts.findIndex(function (o) { return o.value === val; });
    var autoName = R.useId ? R.useId() : 'ga-rg';
    var name = p.name || autoName;
    var host = R.useRef(null), cvs = R.useRef(null), wells = R.useRef([]);
    var M = useConst(function () {
      var M = {
        bleed: 14, idx: -2, r: 6.5, rip: [], seed: (seedCounter++ * 6.7) % 61,
        lx: new Spring(0, LEAD[0], LEAD[1]), ly: new Spring(0, LEAD[0], LEAD[1]),
        tx: new Spring(0, TRAIL[0], TRAIL[1]), ty: new Spring(0, TRAIL[0], TRAIL[1]),
        grow: new Spring(0, 260, 0.4),
        floorEl: function () { return wells.current[0] || host.current; },
        measure: function (snap) {
          var el = wells.current[M.idx], hostEl = host.current;
          if (!el || !hostEl) { M.grow.t = 0; M.wake && M.wake(); return; }
          var hr = hostEl.getBoundingClientRect(), wr = el.getBoundingClientRect();
          var sc = hostEl.offsetWidth ? hr.width / hostEl.offsetWidth : 1; sc = sc || 1;
          var x = (wr.left - hr.left + wr.width / 2) / sc, y = (wr.top - hr.top + wr.height / 2) / sc;
          M.r = wr.width / sc / 2 - 3.5;
          if (snap || M.grow.x < 0.05) { M.lx.snap(x); M.ly.snap(y); M.tx.snap(x); M.ty.snap(y); if (snap) M.grow.snap(1); }
          else { M.lx.t = M.tx.t = x; M.ly.t = M.ty.t = y; }
          M.grow.t = 1;
          M.wake && M.wake();
        },
        onResize: function () { M.measure(true); },
        step: function (dt, now) {
          var a = M.lx.step(dt), b = M.ly.step(dt), c = M.tx.step(dt), d = M.ty.step(dt), e = M.grow.step(dt), f = ripplesAlive(M.rip, now);
          return a || b || c || d || e || f;
        },
        scene: function (w, hh, B) {
          var g = Math.max(0, M.grow.x), base = { k: 4, ripples: M.rip, seed: M.seed, shadow: 0.6, small: true, center: [B + M.lx.x, B + M.ly.x], alpha: M.dim ? 0.45 : 1 };
          if (g < 0.02) { base.prims = []; return base; }
          var len = Math.hypot(M.lx.x - M.tx.x, M.ly.x - M.ty.x), r = M.r * Math.min(g, 1.15), thin = 1 / (1 + len / (2 * M.r) * 0.5);
          base.prims = [[1, B + M.tx.x, B + M.ty.x, B + M.lx.x, B + M.ly.x, r, thin, r, 0, 0, 0, 0]];
          return base;
        }
      };
      return M;
    });
    var dim = !!(opts[idx] && opts[idx].disabled);
    R.useLayoutEffect(function () {
      M.dim = dim;
      if (M.idx !== idx) { var first = M.idx === -2; M.idx = idx; M.measure(first); }
    });
    var live = useMetal(host, cvs, M, [dim]);
    function choose(i) {
      var o = opts[i]; if (!o || o.disabled) return;
      if (!ctrl) st[1](o.value);
      p.onChange && p.onChange(o.value);
    }
    return h('div', {
      ref: host, role: 'radiogroup', 'aria-label': p['aria-label'],
      className: cx('ga-radios', p.direction === 'row' && 'ga-radios--row', !live && 'ga-flat', p.className)
    }, metalCanvas(cvs), opts.map(function (o, i) {
      var sel = i === idx;
      return h('label', { key: String(o.value), className: cx('ga-radio', sel && 'is-selected', o.disabled && 'is-disabled') },
        h('span', { className: 'ga-radio__well', ref: function (el) { wells.current[i] = el; } },
          h('input', {
            type: 'radio', name: name, value: String(o.value), checked: sel, disabled: o.disabled, className: 'ga-radio__input',
            onChange: function () { choose(i); }
          })),
        h('span', { className: 'ga-radio__label' }, o.label),
        o.hint ? h('span', { className: 'ga-radio__hint' }, o.hint) : null);
    }));
  }

  /* ---------- Progress ---------- */
  // A thread of gallium pours along a groove with a fatter leading meniscus. Without a value, three drops travel,
  // merging and splitting as they pass each other.
  function smooth01(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function Progress(p) {
    var max = p.max == null ? 100 : p.max;
    var indet = p.value == null;
    var frac = indet ? 0 : Math.max(0, Math.min(1, p.value / max));
    var host = R.useRef(null), cvs = R.useRef(null), groove = R.useRef(null), pr = useLatest(p);
    var M = useConst(function () {
      var M = {
        bleed: 14, frac: frac, indet: indet, seed: (seedCounter++ * 8.3) % 59,
        fill: new Spring(frac, 110, 0.78),
        floorEl: function () { return groove.current; },
        step: function (dt) { var a = M.fill.step(dt); return a || (M.indet && !RM); },
        scene: function (w, hh, B, now) {
          var y = B + hh / 2, base = { k: 7, seed: M.seed, shadow: 0.5, small: true, center: [B + w / 2, y], alloy: pr.current.alloy };
          if (M.indet) {
            var t = RM ? 0.35 : now / 1000, prims = [];
            for (var i = 0; i < 3; i++) {
              var ph = (t * 0.42 + i * 0.27) % 1, env = smooth01(0, 0.12, ph) * smooth01(1, 0.86, ph);
              var x = B + 6 + ph * (w - 12), r = (3.2 + 1.6 * Math.sin(ph * Math.PI)) * env, half = 9 * Math.sin(ph * Math.PI) * env;
              if (r > 0.3) prims.push([1, x - half, y, x + half, y, r, 0.95, r, 0, 0, 0, 0]);
            }
            base.prims = prims;
            return base;
          }
          var f = Math.max(0, Math.min(1.02, M.fill.x)), rr = 3.6, x0 = B + 6, xe = x0 + (w - 12) * f;
          if (f < 0.004) { base.prims = []; return base; }
          base.prims = [[1, x0, y, xe, y, rr, 0.9, rr, 0, 0, 0, 0], [1, xe, y, xe, y, 5, 1, 5, 0, 0, 0, 0]];
          return base;
        }
      };
      return M;
    });
    if (M.frac !== frac || M.indet !== indet) { M.frac = frac; M.indet = indet; M.fill.t = frac; M.wake && M.wake(); }
    var live = useMetal(host, cvs, M, [p.alloy]);
    var pct = Math.round(frac * 100);
    var labelId = (R.useId ? R.useId() : 'ga-pg') + '-l';
    var shown = indet ? null : (p.format ? p.format(p.value) : pct + '%');
    return h('div', { className: cx('ga-progress', p.className) },
      p.label ? h('div', { className: 'ga-progress__head' },
        h('span', { id: labelId, className: 'ga-progress__label' }, p.label),
        indet ? null : h('span', { className: 'ga-progress__value', 'aria-hidden': true }, shown)) : null,
      h('div', {
        ref: host, className: cx('ga-progress__rail', !live && 'ga-flat'), role: 'progressbar',
        'aria-labelledby': p.label ? labelId : undefined, 'aria-label': p.label ? undefined : p['aria-label'],
        'aria-valuemin': 0, 'aria-valuemax': indet ? undefined : max, 'aria-valuenow': indet ? undefined : p.value,
        'aria-valuetext': p.format && !indet ? shown : undefined,
        style: { '--ga-p': frac }
      }, h('div', { ref: groove, className: 'ga-progress__groove' }), metalCanvas(cvs)));
  }

  /* ---------- Spinner ---------- */
  // Three droplets orbit at varying radii; when they pass close enough they merge with a neck, then pull apart.
  function Spinner(p) {
    var size = p.size || 40;
    var host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
    var M = useConst(function () {
      return {
        bleed: 10, seed: (seedCounter++ * 9.1) % 53,
        step: function () { return !RM; },
        scene: function (w, hh, B, now) {
          var t = RM ? 0.8 : now / 1000, s = w / 40, c = B + w / 2, d = B + hh / 2, prims = [];
          for (var i = 0; i < 3; i++) {
            var a = t * 2.3 + i * 2.094 + 0.7 * Math.sin(t * 1.3 + i * 1.7);
            var orb = s * (8.5 + 4 * Math.sin(t * 1.9 + i * 2.3)), r = s * (6.6 + 1.4 * Math.sin(t * 2.7 + i));
            var x = c + Math.cos(a) * orb, y = d + Math.sin(a) * orb;
            prims.push([1, x, y, x, y, r, 1, r, 0, 0, 0, 0]);
          }
          return { prims: prims, k: 5.5 * s, seed: 0, center: [c, d], shadow: 0.6, alloy: pr.current.alloy, small: true };
        }
      };
    });
    var live = useMetal(host, cvs, M, [p.alloy]);
    return h('span', {
      ref: host, role: 'status', 'aria-label': p.label || 'Loading',
      className: cx('ga-spinner', !live && 'ga-flat', p.className), style: Object.assign({ width: size, height: size }, p.style)
    }, metalCanvas(cvs));
  }

  /* ---------- Toast ---------- */
  // A drop lands at the leading end, splashes and spreads into a pill; dismissing drains it back to a drop.
  function Toast(p) {
    var open = p.open !== false;
    var st = R.useState(open), shown = st[0], setShown = st[1];
    var host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
    var M = useConst(function () {
      var M = {
        bleed: 26, open: open, rip: [], seed: (seedCounter++ * 3.3) % 47, fired: !open,
        spread: new Spring(0, 150, 0.5),
        land: function () {
          var el = host.current;
          if (el) addRipple(M.rip, M.bleed + el.offsetHeight / 2, M.bleed + el.offsetHeight / 2, 2.2);
        },
        step: function (dt, now) {
          var a = M.spread.step(dt), b = ripplesAlive(M.rip, now);
          if (!M.open && !a && !M.fired && M.spread.x <= 0.001) {
            M.fired = true;
            setTimeout(function () { setShown(false); pr.current.onClosed && pr.current.onClosed(); }, 0);
          }
          return a || b;
        },
        scene: function (w, hh, B) {
          var e = Math.max(0, M.spread.x), e1 = Math.min(e, 1), y = B + hh / 2, r0 = 8 * Math.min(1, e * 6);
          var x0 = B + hh / 2, cx0 = x0 + (B + w / 2 - x0) * e1;
          var hx = r0 + (w / 2 - r0) * e, hy = r0 + (hh / 2 - r0) * Math.min(e, 1.06);
          if (r0 < 0.3) return { prims: [] };
          return {
            prims: [[0, cx0, y, hx, hy, hy, 0.95, 12, 0, 0.12, 0, 0]], k: 6, ripples: M.rip, wobble: 0.8, seed: M.seed,
            sag: 0.0002, center: [B + w / 2, y], alloy: pr.current.alloy
          };
        }
      };
      return M;
    });
    if (M.open !== open) {
      M.open = open;
      if (open) { M.fired = false; if (!shown) setShown(true); M.land(); }
      M.spread.t = open ? 1 : 0;
      M.wake && M.wake();
    }
    R.useEffect(function () {
      if (open) { M.spread.t = 1; M.land(); M.wake && M.wake(); }
    }, []);
    var live = useMetal(host, cvs, M, [p.alloy]);
    // Without a running renderer there is no drain to wait for: close at once.
    R.useEffect(function () {
      if (!open && !M.fired && !animating(live)) { M.fired = true; M.spread.snap(0); setShown(false); pr.current.onClosed && pr.current.onClosed(); }
    }, [open, live]);
    return h('div', {
      ref: host, role: 'status', 'aria-live': 'polite',
      className: cx('ga-toast', open && 'is-open', !open && !shown && 'is-closed', !live && 'ga-flat', p.className), style: p.style
    }, metalCanvas(cvs),
      h('div', { className: 'ga-toast__body' },
        h('span', { className: 'ga-toast__msg' }, p.children),
        p.action || null,
        p.onDismiss ? h('button', { type: 'button', className: 'ga-toast__close', 'aria-label': 'Dismiss', onClick: p.onDismiss },
          h('svg', { viewBox: '0 0 16 16', width: 16, height: 16, 'aria-hidden': true },
            h('path', { d: 'M4 4l8 8M12 4l-8 8', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', fill: 'none' }))) : null));
  }

  /* ---------- Dialog ---------- */
  // A native <dialog> (focus trap, Escape, top layer). The gallium surface pours open from a drop at its centre and drains
  // back on close; the matte surface is for longer content, because body copy never sits on metal.
  function useDialogShell(p, onDrained) {
    var ref = R.useRef(null), pr = useLatest(p), downOnBackdrop = R.useRef(false);
    var open = !!p.open;
    var st = R.useState(open), mounted = st[0], setMounted = st[1];
    R.useEffect(function () {
      var d = ref.current; if (!d) return;
      if (open) { setMounted(true); if (!d.open) { try { d.showModal(); } catch (e) { d.setAttribute('open', ''); } } }
    }, [open]);
    R.useEffect(function () {
      var d = ref.current; if (!d) return;
      function onCancel(e) { e.preventDefault(); pr.current.onClose && pr.current.onClose(); }
      d.addEventListener('cancel', onCancel);
      return function () { d.removeEventListener('cancel', onCancel); };
    }, []);
    function finish() {
      var d = ref.current;
      if (d && d.open) d.close();
      setMounted(false);
      onDrained && onDrained();
      p.onClosed && p.onClosed();
    }
    return { ref: ref, open: open, mounted: mounted, finish: finish, downOnBackdrop: downOnBackdrop };
  }
  function dialogFrame(p, shell, surface) {
    return h('dialog', {
      ref: shell.ref, className: cx('ga-dialog', shell.open && 'is-open', p.className),
      'aria-labelledby': p.title ? shell.titleId : undefined, 'aria-label': p.title ? undefined : p['aria-label'],
      // Only a press that starts and ends on the backdrop closes it, so dragging a text selection out does not.
      onPointerDown: function (e) { shell.downOnBackdrop.current = e.target === shell.ref.current; },
      onClick: function (e) {
        var hit = e.target === shell.ref.current && shell.downOnBackdrop.current;
        shell.downOnBackdrop.current = false;
        if (hit && p.dismissible !== false) p.onClose && p.onClose();
      }
    }, surface);
  }
  function dialogBody(p, titleId) {
    return h('div', { className: 'ga-dialog__body' },
      p.title ? h('h2', { id: titleId, className: 'ga-dialog__title' }, p.title) : null,
      p.children ? h('div', { className: 'ga-dialog__content' }, p.children) : null,
      p.actions ? h('div', { className: 'ga-dialog__actions' }, p.actions) : null);
  }
  function LiquidDialog(p) {
    var titleId = (R.useId ? R.useId() : 'ga-dlg') + '-t';
    var host = R.useRef(null), cvs = R.useRef(null), pr = useLatest(p);
    var shell = useDialogShell(p);
    shell.titleId = titleId;
    var fin = useLatest(shell.finish);
    var M = useConst(function () {
      var M = {
        bleed: 30, rip: [], seed: (seedCounter++ * 5.9) % 43, open: false, closing: false,
        spread: new Spring(0, 140, 0.5),
        step: function (dt, now) {
          var a = M.spread.step(dt), b = ripplesAlive(M.rip, now);
          if (M.closing && !a && M.spread.x <= 0.001) { M.closing = false; setTimeout(function () { fin.current(); }, 0); }
          return a || b;
        },
        scene: function (w, hh, B) {
          var e = Math.max(0, M.spread.x), e1 = Math.min(e, 1), r0 = 10 * Math.min(1, e * 6);
          if (r0 < 0.3) return { prims: [] };
          var hx = r0 + (w / 2 - r0) * e, hy = r0 + (hh / 2 - r0) * Math.min(e, 1.04), cx0 = B + w / 2, cy0 = B + hh / 2;
          return {
            prims: [[0, cx0, cy0, hx, hy, Math.min(28, hy) * (0.6 + 0.4 * e1) + (1 - e1) * r0, 0.85, 16, 0, 0.16, 0, 0]],
            k: 8, ripples: M.rip, wobble: 1.3, seed: M.seed, sag: 0.00005, center: [cx0, cy0], alloy: pr.current.alloy
          };
        }
      };
      return M;
    });
    if (M.open !== shell.open) {
      M.open = shell.open;
      M.closing = !shell.open && shell.mounted;
      M.spread.t = shell.open ? 1 : 0;
      if (!shell.open && !shell.mounted) M.spread.snap(0);
      M.wake && M.wake();
    }
    R.useEffect(function () {
      if (shell.open && host.current && M.spread.x < 0.01) {
        addRipple(M.rip, M.bleed + host.current.offsetWidth / 2, M.bleed + host.current.offsetHeight / 2, 2.6);
        M.spread.t = 1; M.wake && M.wake();
      }
    }, [shell.open]);
    var live = useMetal(host, cvs, M, [p.alloy]);
    // Without a running renderer there is no drain to wait for: close at once.
    R.useEffect(function () {
      if (!shell.open && shell.mounted && !animating(live)) { M.closing = false; M.spread.snap(0); fin.current(); }
    }, [shell.open, shell.mounted, live]);
    return dialogFrame(p, shell, h('div', { ref: host, className: cx('ga-dialog__surface', 'ga-dialog__surface--liquid', !live && 'ga-flat'), style: p.width ? { width: p.width } : undefined },
      metalCanvas(cvs), dialogBody(p, titleId)));
  }
  function MatteDialog(p) {
    var titleId = (R.useId ? R.useId() : 'ga-dlg') + '-t';
    var shell = useDialogShell(p);
    shell.titleId = titleId;
    var fin = useLatest(shell.finish);
    R.useEffect(function () {
      if (!shell.open && shell.mounted) { var t = setTimeout(function () { fin.current(); }, RM ? 0 : 220); return function () { clearTimeout(t); }; }
    }, [shell.open]);
    return dialogFrame(p, shell, h('div', { className: 'ga-dialog__surface ga-dialog__surface--matte', style: p.width ? { width: p.width } : undefined }, dialogBody(p, titleId)));
  }
  function Dialog(p) { return p.surface === 'matte' ? h(MatteDialog, p) : h(LiquidDialog, p); }

  /* ---------- Menu ---------- */
  // A matte panel of items with one gallium bead under the active item. The bead's top and bottom edges ride lead and
  // trail springs, so it stretches as it slides from item to item.
  function Menu(p) {
    var items = p.items || [];
    var st = R.useState(false), open = st[0], setOpen = st[1];
    var act = R.useState(-1), active = act[0], setActive = act[1];
    var baseId = R.useId ? R.useId() : 'ga-menu';
    var wrap = R.useRef(null), trig = R.useRef(null), host = R.useRef(null), cvs = R.useRef(null), rows = R.useRef([]), picking = R.useRef(0);
    var M = useConst(function () {
      var M = {
        bleed: 12, rip: [], seed: (seedCounter++ * 2.3) % 41, idx: -1,
        top: new Spring(0, LEAD[0], LEAD[1]), bot: new Spring(0, TRAIL[0], TRAIL[1]), grow: new Spring(0, 300, 0.45),
        x0: 6, x1: 100,
        floorEl: function () { return host.current; },
        aim: function (i, snap) {
          var el = rows.current[i];
          if (!el) { M.grow.t = 0; M.wake && M.wake(); return; }
          var t = el.offsetTop, b = t + el.offsetHeight;
          M.x0 = el.offsetLeft; M.x1 = el.offsetLeft + el.offsetWidth;
          if (snap || M.grow.x < 0.05) { M.top.snap(t); M.bot.snap(b); }
          else if (t > M.top.t) { M.bot.set(LEAD[0], LEAD[1]); M.top.set(TRAIL[0], TRAIL[1]); M.top.t = t; M.bot.t = b; }
          else { M.top.set(LEAD[0], LEAD[1]); M.bot.set(TRAIL[0], TRAIL[1]); M.top.t = t; M.bot.t = b; }
          M.grow.t = 1;
          M.wake && M.wake();
        },
        step: function (dt, now) { var a = M.top.step(dt), b = M.bot.step(dt), c = M.grow.step(dt), d = ripplesAlive(M.rip, now); return a || b || c || d; },
        scene: function (w, hh, B) {
          var g = Math.max(0, M.grow.x);
          if (g < 0.02) return { prims: [] };
          var t = Math.min(M.top.x, M.bot.x), b = Math.max(M.top.x, M.bot.x), cy = B + (t + b) / 2, hy = (b - t) / 2 * Math.min(g, 1.1), hx = (M.x1 - M.x0) / 2 * Math.min(1, 0.6 + 0.4 * g);
          var rest = (rows.current[M.idx] ? rows.current[M.idx].offsetHeight : 36) / 2, thin = Math.sqrt(Math.min(1, rest / Math.max(hy, 1)));
          return { prims: [[0, B + (M.x0 + M.x1) / 2, cy, hx, hy, Math.min(hy, 14), 0.9 * Math.max(0.6, thin), 10, 0, 0, 0, 0]], k: 4, ripples: M.rip, seed: M.seed, center: [B + w / 2, cy], shadow: 0.7 };
        }
      };
      return M;
    });
    R.useLayoutEffect(function () {
      if (!open) { M.idx = -1; M.grow.snap(0); return; }
      if (M.idx !== active) { var first = M.idx < 0; M.idx = active; M.aim(active, first); }
    });
    R.useEffect(function () {
      if (!open) return;
      function onDoc(e) { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); }
      document.addEventListener('pointerdown', onDoc);
      return function () { document.removeEventListener('pointerdown', onDoc); };
    }, [open]);
    R.useEffect(function () { if (open && active >= 0 && rows.current[active]) rows.current[active].focus(); }, [open, active]);
    R.useEffect(function () { return function () { clearTimeout(picking.current); }; }, []);
    var live = useMetal(host, cvs, M);
    function enabled(i) { return !!items[i] && !items[i].separator && !items[i].disabled; }
    function move(from, d) { var n = items.length; for (var k = 1; k <= n; k++) { var i = (from + d * k + n * 4) % n; if (enabled(i)) return i; } return enabled(from) ? from : -1; }
    function openWith(i) { setOpen(true); setActive(i); }
    function close(refocus) { setOpen(false); setActive(-1); var b = refocus && trig.current && trig.current.querySelector('button'); if (b) b.focus(); }
    function pick(i) {
      if (!enabled(i) || picking.current) return;
      var el = rows.current[i];
      if (el) { addRipple(M.rip, M.bleed + el.offsetLeft + el.offsetWidth / 2, M.bleed + el.offsetTop + el.offsetHeight / 2, 1.6); M.wake && M.wake(); }
      var it = items[i];
      picking.current = setTimeout(function () { picking.current = 0; close(true); it.onSelect && it.onSelect(); }, RM ? 0 : 140);
    }
    function onTrigKey(e) {
      if (e.key === 'Escape' && open) { e.preventDefault(); close(true); }
      else if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openWith(move(-1, 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); openWith(move(0, -1)); }
    }
    function onMenuKey(e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(move(active, 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(move(active, -1)); }
      else if (e.key === 'Home') { e.preventDefault(); setActive(move(-1, 1)); }
      else if (e.key === 'End') { e.preventDefault(); setActive(move(0, -1)); }
      else if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'Tab') { close(false); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(active); }
    }
    var trigger = h(Button, {
      variant: p.variant || 'liquid', size: p.size,
      'aria-haspopup': 'menu', 'aria-expanded': open, 'aria-controls': baseId,
      onClick: function () { if (open) close(false); else openWith(-1); },
      onKeyDown: onTrigKey
    }, p.label);
    return h('div', { ref: wrap, className: cx('ga-menu', p.align === 'end' && 'ga-menu--end', p.className) },
      h('span', { ref: trig, className: 'ga-menu__trigger' }, trigger),
      h('div', {
        ref: host, id: baseId, role: 'menu', 'aria-label': typeof p.label === 'string' ? p.label : p['aria-label'],
        hidden: !open, className: cx('ga-menu__panel', !live && 'ga-flat'), onKeyDown: onMenuKey
      }, metalCanvas(cvs), items.map(function (it, i) {
        if (it.separator) return h('div', { key: 'sep' + i, role: 'separator', className: 'ga-menu__sep' });
        return h('div', {
          key: i, role: 'menuitem', tabIndex: -1, 'aria-disabled': it.disabled || undefined,
          ref: function (el) { rows.current[i] = el; },
          className: cx('ga-menu__item', i === active && 'is-active', it.tone === 'rust' && 'ga-menu__item--rust'),
          onPointerMove: function () { if (i !== active && enabled(i)) setActive(i); },
          onClick: function () { pick(i); }
        }, h('span', null, it.label), it.hint ? h('span', { className: 'ga-menu__hint' }, it.hint) : null);
      })));
  }

  /* ---------- Tooltip ---------- */
  // A small puddle that grows out of a drop next to its anchor, with a satellite bead joined to it by a neck.
  function Tooltip(p) {
    var st = R.useState(false), open = p.open != null ? !!p.open : st[0], setOpen = st[1];
    var id = (R.useId ? R.useId() : 'ga-tip') + '-tip';
    var host = R.useRef(null), cvs = R.useRef(null), timer = R.useRef(0);
    var M = useConst(function () {
      var M = {
        bleed: 16, seed: (seedCounter++ * 1.9) % 37, spread: new Spring(0, 220, 0.5), open: false,
        step: function (dt) { return M.spread.step(dt); },
        scene: function (w, hh, B) {
          var e = Math.max(0, M.spread.x), e1 = Math.min(e, 1), r0 = 5 * Math.min(1, e * 6);
          if (r0 < 0.3) return { prims: [] };
          var cx0 = B + w / 2, by = B + hh, cy0 = by - r0 - (hh / 2 - r0) * e1;
          var hx = r0 + (w / 2 - r0) * e, hy = r0 + (hh / 2 - r0) * Math.min(e, 1.05);
          var tail = 3.4 * e1;
          var prims = [[0, cx0, cy0, hx, hy, hy, 0.9, 8, 0, 0, 0, 0]];
          if (tail > 0.5) prims.push([1, cx0, by + 6, cx0, by + 6, tail, 1, tail, 0, 0, 0, 0]);
          return { prims: prims, k: 5, seed: M.seed, center: [cx0, cy0], shadow: 0.7 };
        }
      };
      return M;
    });
    if (M.open !== open) { M.open = open; M.spread.t = open ? 1 : 0; M.wake && M.wake(); }
    var live = useMetal(host, cvs, M);
    function show() { clearTimeout(timer.current); timer.current = setTimeout(function () { setOpen(true); }, p.delay == null ? 350 : p.delay); }
    function hide() { clearTimeout(timer.current); setOpen(false); }
    R.useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
    var child = R.Children.only(p.children);
    var own = child.props && child.props['aria-describedby'];
    var anchor = R.cloneElement(child, { 'aria-describedby': own ? own + ' ' + id : id });
    return h('span', {
      className: cx('ga-tipwrap', p.className),
      onPointerEnter: show, onPointerLeave: hide, onFocus: show, onBlur: hide,
      onKeyDown: function (e) { if (e.key === 'Escape') hide(); }
    }, anchor,
      h('span', { ref: host, id: id, role: 'tooltip', className: cx('ga-tip', open && 'is-open', !live && 'ga-flat') },
        metalCanvas(cvs), h('span', { className: 'ga-tip__text' }, p.content)));
  }

  Object.assign(NS, {
    Button: Button, Toggle: Toggle, Segmented: Segmented, Slider: Slider, Pool: Pool, Glyph: Glyph, Badge: Badge, TextField: TextField, Checkbox: Checkbox, RadioGroup: RadioGroup, Progress: Progress, Spinner: Spinner, Toast: Toast, Dialog: Dialog, Menu: Menu, Tooltip: Tooltip,
    supported: function () { return !!init(); },
    /** Stop (false) or resume (true) the reflected room following the pointer. */
    setRoomTracking: function (on) { E.still = !on; if (!on) { E.yaw.t = 0; E.pitch.t = 0; wake(); } },
    refreshTheme: function () { if (E.ok) readTheme(); }
  });
})();
