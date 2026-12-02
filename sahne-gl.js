'use strict';
/* =====================================================================
   WebGL NEBULA — ekran kartında çizilen canlı arka plan (fx.js'ten sonra).
   Rütbe rengiyle boyanır; düşük çözünürlükte, 30 fps ile çalışır.
   WebGL yoksa sessizce çekilir, CSS aurora devam eder.
   ===================================================================== */
(() => {
  const sahne = document.getElementById('sahne'); if (!sahne) return;
  const c = document.createElement('canvas'); c.id = 'gl';
  const gl = c.getContext('webgl', {antialias:false, alpha:false, powerPreference:'low-power'});
  if (!gl) return;
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec3 c1;uniform vec3 c2;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
  float tt=t*.035;
  vec2 q=vec2(fbm(p*1.5+tt),fbm(p*1.5-tt+5.2));
  vec2 w=vec2(fbm(p*2.+q*1.8+vec2(tt*1.7,-tt)),fbm(p*2.-q*1.4+vec2(-tt,tt*1.3)+3.1));
  float f=fbm(p*2.2+w*1.6);
  vec3 col=vec3(.008,.012,.035);
  col+=c1*pow(smoothstep(.3,.78,f),1.4)*1.05;
  col+=c2*smoothstep(.42,.8,w.x)*smoothstep(.25,.7,f)*.7;
  col+=mix(c1,vec3(1.),.25)*pow(max(0.,1.-abs(f-.58)*8.),3.)*.4;
  float v=abs(sin((p.x*1.3+w.y*2.2)*5.+t*.25));
  col+=mix(c1,vec3(1.),.3)*pow(1.-v,26.)*.45*smoothstep(.45,.85,f);
  col+=c1*.32*smoothstep(1.,0.,length(p-vec2(0.,.62))*1.2);
  col*=smoothstep(1.9,.1,length(p*vec2(.9,1.)));
  vec2 g=floor(gl_FragCoord.xy);float s=h(g);
  col+=vec3(.8,.9,1.)*step(.9975,s)*(.45+.55*sin(t*1.7+s*300.));
  gl_FragColor=vec4(col,1.);
}`;
  function derle(tip, src){ const s = gl.createShader(tip); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
  const vs = derle(gl.VERTEX_SHADER, VS), fs = derle(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = {r:gl.getUniformLocation(pr,'r'), t:gl.getUniformLocation(pr,'t'), c1:gl.getUniformLocation(pr,'c1'), c2:gl.getUniformLocation(pr,'c2')};

  sahne.insertBefore(c, sahne.querySelector('.bg-daire'));
  sahne.classList.add('gl-aktif');
  const OLCEK = .5;
  function boyut(){ c.width = Math.max(1, Math.round(innerWidth*OLCEK)); c.height = Math.max(1, Math.round(innerHeight*OLCEK)); gl.viewport(0,0,c.width,c.height); }
  boyut(); addEventListener('resize', boyut);
  const hex = s => { s = (s||'').trim().replace('#',''); if (s.length===3) s = s.split('').map(x=>x+x).join('');
    const n = parseInt(s,16); return isNaN(n) ? [.29,.66,1] : [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]; };
  let renk = [.29,.66,1], hedef = renk.slice(), sonRenk = 0, sonCiz = 0;
  const bas = performance.now();
  function ciz(now){
    requestAnimationFrame(ciz);
    if (document.hidden) return;
    const az = document.body.classList.contains('az-efekt');
    if (now - sonCiz < (az ? 1000 : 33)) return;
    sonCiz = now;
    if (now - sonRenk > 1000) { sonRenk = now; hedef = hex(getComputedStyle(document.documentElement).getPropertyValue('--tema')); }
    renk = renk.map((v,i) => v + (hedef[i]-v)*.08);
    gl.uniform2f(U.r, c.width, c.height); gl.uniform1f(U.t, az ? 0 : (now-bas)/1000);
    gl.uniform3fv(U.c1, renk); gl.uniform3f(U.c2, .48, .3, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(ciz);
})();
