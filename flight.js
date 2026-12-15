import * as T from "three";
import { batch, tools } from "./geometry.js";
import { pins, chapters } from "./journey.js";

export function itinerary(node, from, to) {
  const [x, y] = pins[from],
    [a, b] = pins[to];
  const d = `M${x} ${y} Q${(x + a) / 2 + Math.abs(b - y) * 0.34} ${(y + b) / 2 - Math.abs(a - x) * 0.34} ${a} ${b}`;
  node.innerHTML = `<svg viewBox="0 0 360 360" aria-hidden="true"><image href="/india.svg" width="360" height="360"/><path d="${d}" fill="none" stroke="#ffdc99" stroke-width="5"/><circle cx="${x}" cy="${y}" r="7" fill="white"/><circle cx="${a}" cy="${b}" r="7" fill="white"/><circle class="track" r="11" fill="#ffbe60" stroke="white" stroke-width="4"/></svg><section><small>${chapters[from].code} → ${chapters[to].code}</small><strong>${chapters[to].name}</strong><div><i></i></div></section>`;
  const path = node.querySelector("path"),
    dot = node.querySelector(".track"),
    bar = node.querySelector("i"),
    length = path.getTotalLength();
  return (f) => {
    const p = path.getPointAtLength(length * f);
    dot.setAttribute("cx", p.x);
    dot.setAttribute("cy", p.y);
    bar.style.transform = "scaleX(" + f + ")";
  };
}

// The flight pass has its own depth buffer so the cloud deck can obscure
// the district swap without covering the aircraft or its navigation lights.
export function airplane(renderer) {
  const scene = new T.Scene(),
    plane = new T.Group();
  const key = new T.DirectionalLight(0xffebcb, 2.55),
    sky = new T.HemisphereLight(0xe0f3ff, 0xa6b9da, 1.55);
  key.position.set(6, 9, -4);
  scene.add(plane, key, sky);
  const { mesh, oval, cyl, box } = tools(plane);
  const pearl = 0xf9f8f2,
    navy = 0x112e49,
    gold = 0xce9041,
    silver = 0xc1cbd3;
  // Smooth body of revolution with an extended nose and a tapered tail.
  function shell(points, x, y, z, color) {
    const curve = new T.SplineCurve(
      points.map(([z, r]) => new T.Vector2(r, z)),
    );
    const geometry = new T.LatheGeometry(curve.getPoints(68), 48);
    geometry.rotateX(Math.PI / 2);
    mesh(geometry, color, x, y, z);
  }
  shell(
    [
      [-5, 0],
      [-4.85, 0.29],
      [-4.45, 0.505],
      [-3.82, 0.59],
      [-2.8, 0.61],
      [2.4, 0.61],
      [3.4, 0.51],
      [4.64, 0.19],
      [5, 0.08],
      [5.06, 0],
    ],
    0,
    0,
    0,
    pearl,
  );
  function foil(points, thick, color) {
    const shape = new T.Shape(points.map(([a, b]) => new T.Vector2(a, b)));
    const geo = new T.ExtrudeGeometry(shape, {
      depth: thick,
      bevelSegments: 3,
      bevelSize: 0.021,
      bevelThickness: 0.018,
    });
    geo.translate(0, 0, -thick / 2);
    return mesh(geo, color, 0, 0, 0);
  }
  const fin = foil(
    [
      [2.55, 0.32],
      [4.2, 2.14],
      [4.83, 2.14],
      [4.65, 0.1],
    ],
    0.09,
    navy,
  );
  fin.rotation.y = -Math.PI / 2;
  for (const s of [-1, 1]) {
    const wing = foil(
      [
        [0.35, -1.16],
        [5.19, 1.35],
        [5.19, 1.78],
        [1.94, 1.15],
        [0.35, 1.16],
      ],
      0.09,
      silver,
    );
    wing.rotation.x = Math.PI / 2;
    wing.scale.x = s;
    wing.rotation.z = 0.0;
    wing.position.y = -0.14;
    wing.geometry.applyMatrix4(
      new T.Matrix4().makeShear(0, -0.075, 0, 0, 0, 0),
    );
    const tip = foil(
      [
        [1.33, 0.22],
        [1.78, 0.22],
        [2.04, 0.8],
        [1.81, 0.85],
      ],
      0.045,
      navy,
    );
    tip.rotation.y = -Math.PI / 2;
    tip.position.x = s * 5.19;
    const tail = foil(
      [
        [0.09, 3.18],
        [1.97, 4.36],
        [1.97, 4.65],
        [0.09, 4.2],
      ],
      0.06,
      pearl,
    );
    tail.rotation.x = Math.PI / 2;
    tail.scale.x = s;
    tail.position.y = 0.16;
    const x = s * 1.84;
    box(x, -0.25, -0.28, 0.14, 0.56, 0.82, silver, 0.045);
    shell(
      [
        [-0.87, 0.32],
        [-0.8, 0.39],
        [-0.41, 0.42],
        [0.19, 0.37],
        [0.61, 0.245],
        [0.62, 0],
      ],
      x,
      -0.59,
      -0.64,
      navy,
    );
    cyl(x, -0.59, -1.5, 0.325, 0.325, 0.05, 0x0c1927, 40).rotation.x =
      Math.PI / 2;
    mesh(new T.TorusGeometry(0.35, 0.036, 12, 48), silver, x, -0.59, -1.5);
    cyl(x, -0.59, 0.035, 0.16, 0.22, 0.27, 0x344653, 36).rotation.x =
      Math.PI / 2;
    for (let j = 0; j < 23; j++) {
      const z = -3.52 + j * 0.29;
      oval(
        s * (0.597 - 0.014 * Math.max(0, Math.abs(z) - 2.5)),
        0.125,
        z,
        0.019,
        0.081,
        0.057,
        navy,
        2,
      );
    }
    oval(s * 0.374, 0.248, -4.44, 0.078, 0.106, 0.39, navy, 3).rotation.y =
      s * 0.45;
    box(s * 0.577, -0.192, -0.13, 0.026, 0.033, 5.68, gold, 0.009);
    box(s * 0.065, 1.47, 4.19, 0.015, 0.09, 0.82, gold, 0.005).rotation.x =
      0.45;
    oval(
      s * 5.19,
      0.83,
      1.92,
      0.051,
      0.051,
      0.051,
      s > 0 ? 0x66ffcf : 0xff4c37,
      2,
      true,
    );
  }
  batch(plane);
  plane.children[0].material.roughness = 0.36;
  plane.children[0].material.metalness = 0.13;
  const uniforms = {
    progress: { value: 0 },
    aspect: { value: 1 },
    night: { value: 0 },
  };
  const clouds = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      depthTest: false,
      transparent: true,
      vertexShader: `varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader: `varying vec2 at;uniform float progress,aspect,night;
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 float vapor(vec2 p){
 float n=0.,a=.52;
 for(int i=0;i<6;i++){n+=a*noise(p);p=mat2(1.6,-1.21,1.21,1.6)*p+13.;a*=.495;}
 return n;}
 void main(){
 vec2 p=vec2((at.x-.5)*aspect,at.y);
 vec3 sky=mix(vec3(.92,.94,.97),vec3(.17,.48,.79),smoothstep(.38,1.09,p.y));
 sky+=vec3(.6,.34,.17)*exp(-length(p-vec2(.53,.7))*3.7);
 float lift=smoothstep(.01,.32,min(progress,1.-progress));
 float depth=max(.05,.67-p.y);
 vec2 q=vec2(p.x*3.,p.y*5.)+vec2(-progress*3.,3.);
 float n=vapor(q);
 float h=.57-p.y+.52*(n-.48);
 float light=vapor(q+vec2(.08,.13))-n;
 vec3 cloud=mix(vec3(.54,.66,.8),vec3(1.,.977,.936),smoothstep(.19,.73,n-light*1.7));
 vec3 col=mix(sky,cloud,smoothstep(-.045,.12,h));
 vec2 close=vec2(p.x*2.-progress*5.,p.y*4.+progress*1.5);
 float nearCloud=vapor(close+12.);
 col=mix(col,vec3(.95,.97,1.)*(.72+.38*nearCloud),smoothstep(.26,.55,nearCloud*.88-p.y));
 col=mix(col,col*vec3(.16,.25,.41)*(.5+.5*n),night);
 gl_FragColor=vec4(col,lift);
 }`,
    }),
  );
  clouds.frustumCulled = false;
  scene.add(clouds);
  // Draw atmosphere before aircraft even though it blends with the street.
  clouds.material.transparent = false;
  clouds.material.blending = T.CustomBlending;
  clouds.material.blendSrc = T.SrcAlphaFactor;
  clouds.material.blendDst = T.OneMinusSrcAlphaFactor;
  clouds.renderOrder = -100;
  const position = (f, cam, night) => {
    if (f >= 1) return;
    const arc = Math.sin(f * Math.PI),
      bank = Math.sin(f * Math.PI * 2);
    plane.position.set(0, 14 + arc * 14, 20 - 40 * f);
    plane.rotation.set(
      0.14 * Math.cos(f * Math.PI),
      -0.09 * bank,
      -0.19 * bank,
    );
    const yaw = 0.58 + 1.54 * T.MathUtils.smootherstep(f, 0, 1);
    cam.position.copy(plane.position);
    cam.position.x += Math.sin(yaw) * 14;
    cam.position.z += Math.cos(yaw) * 14;
    cam.position.y += 6.7 - arc * 4.3;
    cam.lookAt(plane.position);
    cam.clearViewOffset();
    cam.fov = T.MathUtils.radToDeg(
      2 * Math.atan(Math.max(10.8, 13.8 / cam.aspect) / 28),
    );
    cam.updateProjectionMatrix();
    uniforms.progress.value = f;
    uniforms.aspect.value = cam.aspect;
    uniforms.night.value = night;
    key.intensity = 2.55 - night * 1.6;
    sky.intensity = 1.55 - night * 0.88;
  };
  position.draw = (cam) => {
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(scene, cam);
    renderer.autoClear = true;
  };
  return position;
}
