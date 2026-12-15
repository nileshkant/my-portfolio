import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const road = (a, r = 10) => [r * Math.sin(a), r * Math.cos(a)];
export const stops = [0, -0.73, -1.57, -2.34, 0.99, 1.62, 2.34, 0.5, Math.PI];
export const spots = stops.map((a) => road(a, 12.84));
export const water = -0.55;
export const colors = {
  ink: 0x1c2431,
  wood: 0x895236,
  brass: 0xe5a153,
  ivory: 0xffe5b3,
  red: 0xc04430,
  glass: 0xffc165,
};

export function tools(parent) {
  const cache = parent.templates;
  function template(key, make) {
    if (!cache) return make();
    if (!cache.has(key)) cache.set(key, make());
    return cache.get(key);
  }
  function mesh(geometry, c, x, y, z, glow = false) {
    if (cache) {
      const object = new T.Object3D();
      object.geometry = geometry;
      object.material = { color: new T.Color(c), isMeshBasicMaterial: glow };
      object.position.set(x, y, z);
      parent.add(object);
      return object;
    }
    const mat = glow
      ? new T.MeshBasicMaterial({ color: c })
      : new T.MeshStandardMaterial({ color: c, roughness: 0.85 });
    const object = new T.Mesh(geometry, mat);
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }
  function box(x, y, z, w, h, d, c, r = 0, g = false) {
    if (cache && !r) {
      const obj = mesh(
        template("box", () => new T.BoxGeometry()),
        c,
        x,
        y,
        z,
        g,
      );
      obj.scale.set(w, h, d);
      return obj;
    }
    return mesh(
      r
        ? template(
            [w, h, d, r].join(),
            () => new RoundedBoxGeometry(w, h, d, 2, r),
          )
        : new T.BoxGeometry(w, h, d),
      c,
      x,
      y,
      z,
      g,
    );
  }
  function cyl(x, y, z, a, b, h, c, n = 12, g = false) {
    if (cache) {
      const radius = Math.max(a, b);
      const obj = mesh(
        template(
          "c" + [a / radius, b / radius, n].join(),
          () => new T.CylinderGeometry(a / radius, b / radius, 1, n),
        ),
        c,
        x,
        y,
        z,
        g,
      );
      obj.scale.set(radius, h, radius);
      return obj;
    }
    return mesh(new T.CylinderGeometry(a, b, h, n), c, x, y, z, g);
  }
  const oval = (x, y, z, w, h, d, c, n = 1, g = false) => {
    const obj = mesh(
      template("o" + n, () => new T.IcosahedronGeometry(1, n)),
      c,
      x,
      y,
      z,
      g,
    );
    obj.scale.set(w, h, d);
    return obj;
  };
  function pole(a, b, r, c, n = 7) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a)),
      mid = v
        .clone()
        .multiplyScalar(0.5)
        .add(new T.Vector3(...a));
    const obj = cyl(...mid.toArray(), r, r, v.length(), c, n);
    obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    return obj;
  }
  return { box, cyl, oval, pole, mesh };
}

// One shared wind field. Each vertex stores its freedom to bend, measured
// from the root of its tree, blade of grass or the sewn edge of its flag.
export function batch(group, wind) {
  const buckets = [[], []];
  for (const obj of group.children) {
    obj.updateMatrix();
    const geo = obj.geometry.index
      ? obj.geometry.toNonIndexed()
      : wind
        ? obj.geometry.clone()
        : obj.geometry;
    geo.applyMatrix4(obj.matrix);
    geo.deleteAttribute("uv");
    const pos = geo.attributes.position,
      colors = new Float32Array(pos.count * 3),
      bend = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      obj.material.color.toArray(colors, 3 * i);
      if (obj.flex) {
        const [kind, root] = obj.flex;
        bend[i] =
          kind === 1
            ? -(pos.getX(i) - root) * 0.172
            : kind === 2
              ? Math.max(0, pos.getY(i) - root) * 0.048
              : Math.min(0, pos.getY(i) - root) * 0.47;
      }
      if (
        wind &&
        !obj.material.isMeshBasicMaterial &&
        pos.getY(i) > 0.15 &&
        Math.hypot(pos.getX(i), pos.getZ(i)) < 8
      ) {
        const warm =
          1 +
          0.63 * Math.max(0, Math.sin(pos.getX(i) * 2.22 + 1.44)) +
          0.26 * Math.cos(pos.getY(i) * 0.94);
        colors[i * 3] *= warm;
        colors[i * 3 + 1] *= warm * 0.95;
        colors[i * 3 + 2] *= warm * 0.84;
      }
    }
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    geo.setAttribute("bend", new T.BufferAttribute(bend, 1));
    buckets[obj.material.isMeshBasicMaterial ? 1 : 0].push(geo);
  }
  group.clear();
  buckets.forEach((list, index) => {
    if (!list.length) return;
    addBatch(group, mergeGeometries(list), index, wind);
  });
}

export function addBatch(group, geometry, index, wind) {
  const mat = index
    ? new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
    : new T.MeshStandardMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        roughness: 0.93,
      });
  if (wind && !index)
    mat.onBeforeCompile = (s) => {
      s.uniforms.uTime = wind;
      s.fragmentShader =
        "varying vec3 surfacePoint;\n" +
        s.fragmentShader.replace(
          "#include <color_fragment>",
          `
 #include <color_fragment>
 float grain=fract(52.982*fract(dot(floor(surfacePoint.xy*145.+surfacePoint.z*103.),vec2(.06711,.00583))));
 diffuseColor.rgb*=.909+.17*grain;
 float radius=length(surfacePoint.xz);
 bool paving=surfacePoint.y<.032&&radius>11.86;
 bool stone=surfacePoint.y>.24&&radius<7.15&&diffuseColor.r>diffuseColor.g*1.18;
 if(paving||stone){
 vec2 tiles=paving?surfacePoint.xz*vec2(1.25,2.5):vec2(surfacePoint.x+surfacePoint.z,surfacePoint.y)*vec2(1.65,3.7);
 tiles.x+=mod(floor(tiles.y),2.)*.5;
 vec2 edge=min(fract(tiles),1.-fract(tiles));
 vec2 fw=max(fwidth(tiles),vec2(.001));
 float seam=1.-smoothstep(0.,1.,min(edge.x/fw.x,edge.y/fw.y));
 diffuseColor.rgb*=1.-seam*(paving?.29:.16);
 diffuseColor.rgb*=.94+.09*fract(dot(floor(tiles),vec2(.733,.237)));
 }
 `,
        );
      s.vertexShader = "varying vec3 surfacePoint;\n" + s.vertexShader;
      s.vertexShader =
        "uniform float uTime;attribute float bend;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          `
 surfacePoint=position;vec3 transformed=position;
 float gust=sin(uTime*1.55+position.x*.65+position.z*.42)+.42*sin(uTime*3.1+position.z*.9);
 transformed.x+=max(bend,0.)*(.48+.44*gust);
 transformed.z+=max(bend,0.)*.22*gust+min(bend,0.)*sin(6.*uTime+position.x*6.);
 transformed.y+=min(bend,0.)*.32*cos(uTime*5.+position.x*4.);`,
        );
    };
  const obj = new T.Mesh(geometry, mat);
  obj.castShadow = obj.receiveShadow = !index;
  group.add(obj);
}
