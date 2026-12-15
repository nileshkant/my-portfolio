import { water } from "./geometry.js";
import * as T from "three";

// The horizon is painted once at display resolution. Water refracts the reflected
// camera view, sampled at a lower resolution than the dry land.
function evening(w, h, random) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d"),
    horizon = h * 0.57;
  const gradient = c.createLinearGradient(0, 0, 0, horizon);
  for (const [stop, col] of [
    [0, "#0a172e"],
    [0.35, "#223c61"],
    [0.62, "#69628c"],
    [0.8, "#d78083"],
    [0.94, "#ffb276"],
    [1, "#ffdc96"],
  ])
    gradient.addColorStop(stop, col);
  c.fillStyle = gradient;
  c.fillRect(0, 0, w, h);
  const halo = (x, y, r, color) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "transparent");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  halo(w * 0.78, horizon, h * 0.42, "#ffc56599");
  for (let i = 0; i < (w * h) / 1750; i++) {
    const x = random() * w,
      y = random() * horizon * 0.86,
      r = random() ** 5 * 1.3 + 0.32;
    c.globalAlpha = (1 - y / horizon) * (0.4 + random() * 0.55);
    c.fillStyle = "#fff6de";
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    if (i % 39 === 0) {
      halo(x, y, 10, "#ffcd80aa");
      c.fillStyle = "#fff5d9";
      c.fillRect(x - 3, y - 0.45, 6, 0.9);
      c.fillRect(x - 0.45, y - 4, 0.9, 8);
    }
  }
  c.globalAlpha = 1;
  // Thin, wind-stretched layers above the distant coast.
  for (let i = 0; i < 62; i++) {
    const x = random() * w,
      y = horizon * (0.52 + random() * 0.44);
    c.save();
    c.translate(x, y);
    c.scale(1, 0.01 + random() * 0.055);
    halo(
      0,
      0,
      w * (0.025 + random() * 0.14),
      i % 3 ? "#ffb88c4d" : "#88759d99",
    );
    c.restore();
  }
  for (let j = 0; j < 4; j++) {
    c.fillStyle = ["#b06e80", "#835978", "#574b72", "#313c61"][j];
    c.beginPath();
    c.moveTo(0, horizon);
    let drift = 0;
    for (let i = 0; i <= w + 3; i += 3) {
      const x = i / h;
      drift = drift * 0.935 + random() - 0.5;
      const mountains =
        (0.5 + 0.5 * Math.cos(x * 15 + j * 3.9)) *
        (0.65 + 0.35 * Math.sin(x * 26 + j * 23));
      c.lineTo(
        i,
        horizon -
          h * ((0.094 - j * 0.022) * mountains + 0.033 - j * 0.009) -
          drift * 1.6,
      );
    }
    c.lineTo(w, horizon);
    c.fill();
  }
  const texture = new T.CanvasTexture(canvas);
  texture.generateMipmaps = false;
  texture.minFilter = T.LinearFilter;
  return texture;
}

export function tide(renderer, scene, camera, random) {
  const mirror = new T.PerspectiveCamera(),
    target = new T.WebGLRenderTarget(768, 480);
  target.texture.colorSpace = T.SRGBColorSpace;
  const u = {
    sky: { value: null },
    reflected: { value: target.texture },
    time: { value: 0 },
    aspect: { value: 1 },
    horizon: { value: 0.57 },
    dark: { value: 0 },
    star: { value: new T.Vector2() },
    longitude: { value: 0 },
    radius: { value: 0.03 },
  };
  const surface = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: u,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 at;
 void main(){at=uv;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader: `varying vec2 at;
 uniform sampler2D sky,reflected;
 uniform float time,aspect,horizon,dark,longitude,radius;uniform vec2 star;
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
 float depth=1.-at.y-horizon;
 vec3 col;
 if(depth<0.){
 vec2 uv=vec2(fract(at.x+longitude),1.-.57*(1.-at.y)/horizon);
 col=texture2D(sky,uv).rgb;
 float d=length((at-star)*vec2(aspect,1.));
 float stars=smoothstep(.9985,1.,hash(floor(uv*vec2(aspect,1.)*560.)))*(.73+.21*sin(time*2.+at.x*624.));
 vec3 midnight=vec3(.018,.035,.097)+vec3(.045,.112,.189)*exp(depth*5.)+vec3(stars);
 col=mix(col,midnight,dark);
 vec3 light=mix(vec3(1.,.57,.18),vec3(.45,.65,1.),dark);
 col+=light*(.43*exp(-6.*d)+.44*exp(-26.*d));
 col=mix(col,mix(vec3(1.,.96,.73),vec3(.93,.98,1.),dark),1.-smoothstep(radius,radius+.0018,d));
 }else{
 vec2 p=vec2(at.x*aspect,depth);
 float swell=noise(p*vec2(12.,81.)+vec2(time*.36,-time*.56));
 float ripple=noise(p*vec2(56.,570.)+vec2(time*1.2+swell*2.,time*1.7));
 float wave=.63*swell+.37*ripple;
 vec2 distortion=vec2((wave-.5)*.027,(swell-.5)*.062+(ripple-.5)*.029);
 float d=depth+distortion.y*.47;
 col=mix(vec3(.14,.25,.39),vec3(.021,.082,.16),smoothstep(.025,.44,d));
 col=mix(col,vec3(.91,.49,.46),.87*exp(-max(d,0.)*19.));
 col+=vec3(.18,.19,.26)*(wave-.44);
 vec4 refl=texture2D(reflected,vec2(at.x,1.-at.y)+distortion);
 col*=mix(vec3(1.),vec3(.22,.33,.64),dark);
 float band=abs(at.x-star.x+distortion.x*1.67)*aspect;
 float path=exp(-band/(.023+depth*.18));
 col+=mix(vec3(1.,.69,.29),vec3(.54,.77,1.),dark)*path*(.18+smoothstep(.52,.68,wave)*.95);
 col=mix(col,pow(max(refl.rgb,vec3(0.)),vec3(.455))*.93+vec3(.015,.05,.095),refl.a*.89);
 float glint=smoothstep(.71,.81,wave)*exp(-depth*4.);
 col+=vec3(1.,.62,.38)*glint*.68;
 col+=vec3(.24,.3,.35)*smoothstep(.85,.98,ripple)*swell*.4;
 }

 col+=(hash(gl_FragCoord.xy)-.5)*.016;
 gl_FragColor=vec4(col,1.);
 }`,
    }),
  );
  surface.frustumCulled = false;
  surface.renderOrder = -100;
  scene.add(surface);
  function resize() {
    const aspect = innerWidth / innerHeight;
    u.aspect.value = aspect;
    u.sky.value?.dispose();
    u.sky.value = evening(Math.round(1200 * aspect), 1200, random);
    target.setSize(Math.min(1024, innerWidth), Math.min(640, innerHeight));
  }
  resize();
  window.addEventListener("resize", resize);
  renderer.setClearColor(0, 0);
  // Both camera passes use the same light-space shadows.
  renderer.shadowMap.autoUpdate = false;
  let last = -1;
  const plane = [new T.Plane(new T.Vector3(0, 1, 0), -water)],
    sun = new T.Vector3(),
    local = new T.Vector3();
  const direction = new T.Vector3();
  return (time, play, night, horizon, source) => {
    renderer.shadowMap.needsUpdate = true;
    u.time.value = time;
    u.dark.value = night;
    camera.getWorldDirection(direction);
    u.longitude.value = Math.atan2(direction.x, -direction.z) / 6.283 + 0.04;
    sun.copy(source).normalize();
    u.radius.value = 0.018 / Math.tan((camera.fov * Math.PI) / 360);
    local.copy(sun).multiplyScalar(60).add(camera.position).project(camera);
    if (sun.dot(direction) < 0) u.star.value.set(-10, -10);
    else u.star.value.set(0.5 + local.x * 0.5, 0.5 + local.y * 0.5);
    u.horizon.value =
      (innerWidth / innerHeight < 0.94 ? 0.3 : 0.439) * (1 - play) +
      play * horizon;
    if (time - last > 1 / 22 || (play > 0 && play < 1)) {
      last = time;
      mirror.copy(camera);
      mirror.layers.disable(1);
      if (mirror.view) mirror.view.offsetY = -camera.view.offsetY;
      mirror.updateProjectionMatrix();
      mirror.position.y = 2 * water - camera.position.y;
      mirror.rotation.x = -camera.rotation.x;
      mirror.quaternion.copy(camera.quaternion);
      mirror.quaternion.x *= -1;
      mirror.quaternion.z *= -1;
      surface.visible = false;
      renderer.clippingPlanes = plane;
      renderer.setRenderTarget(target);
      renderer.render(scene, mirror);
      renderer.setRenderTarget(null);
      renderer.clippingPlanes = [];
      surface.visible = true;
    }
    renderer.render(scene, camera);
  };
}
