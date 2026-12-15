import * as T from "three";

// Triangle order survives both the Wasm batch and the non-indexed fallback.
// Keep ranges, not a second set of vertex buffers, for interactive buildings.
export function captureFronts(group) {
  const offsets = [0, 0],
    buildings = new Map();
  for (const object of group.children) {
    const layer = Number(!!object.material.isMeshBasicMaterial);
    const size =
      object.geometry.index?.count ?? object.geometry.attributes.position.count;
    if (object.front) {
      if (!buildings.has(object.front))
        buildings.set(object.front, [null, null]);
      const ranges = buildings.get(object.front);
      ranges[layer] ??= { start: offsets[layer], count: 0 };
      ranges[layer].count += size;
    }
    offsets[layer] += size;
  }
  return buildings;
}

export function storefronts(group, buildings) {
  const mask = new T.MeshBasicMaterial({
    side: T.DoubleSide,
    colorWrite: false,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
    stencilWrite: true,
    stencilRef: 1,
    stencilZPass: T.ReplaceStencilOp,
  });
  const width = { value: new T.Vector2() };
  const strokes = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return new T.ShaderMaterial({
      side: T.DoubleSide,
      depthWrite: false,
      stencilWrite: true,
      stencilFunc: T.NotEqualStencilFunc,
      stencilRef: 1,
      uniforms: {
        width,
        dir: { value: new T.Vector2(Math.cos(a), Math.sin(a)) },
      },
      vertexShader: `uniform vec2 width,dir;
      void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_Position.xy+=dir*width*gl_Position.w;}`,
      fragmentShader: `void main(){gl_FragColor=vec4(1.,.83,.44,1.);}`,
    });
  });
  const fronts = [],
    parts = group.children.slice();
  for (const [building, ranges] of buildings) {
    const edge = new T.Group();
    edge.visible = false;
    group.add(edge);
    const hits = [];
    ranges.forEach((range, i) => {
      if (!range) return;
      const source = parts[i].geometry;
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", source.attributes.position);
      if (source.index) geo.setIndex(source.index);
      geo.setDrawRange(range.start, range.count);
      geo.boundingSphere = building.box.getBoundingSphere(new T.Sphere());
      geo.boundingBox = building.box;
      [mask, ...strokes].forEach((material, index) => {
        const mesh = new T.Mesh(geo, material);
        mesh.renderOrder = index === 0 ? 50 : 51;
        mesh.layers.set(1);
        edge.add(mesh);
        if (!index) hits.push(mesh);
      });
    });
    fronts.push({ ...building, edge, hits });
  }
  let current = null;
  return {
    fronts,
    pick(ray, occlusion) {
      ray.layers.enable(1);
      let nearest = Infinity,
        selected = null;
      for (const front of fronts) {
        if (!ray.ray.intersectsBox(front.box)) continue;
        const hit = ray.intersectObjects(front.hits, false)[0];
        if (hit && hit.distance < nearest) {
          selected = front;
          nearest = hit.distance;
        }
      }
      ray.layers.disable(1);
      if (selected && occlusion) {
        const old = ray.far;
        ray.far = nearest - 0.04;
        const blocked = ray.intersectObjects(parts, false).length;
        ray.far = old;
        if (blocked) return null;
      }
      return selected;
    },
    highlight(front, strength) {
      if (current && current !== front) current.edge.visible = false;
      current = front;
      if (current) {
        current.edge.visible = true;
        width.value.set(
          (2 * strength) / innerWidth,
          (2 * strength) / innerHeight,
        );
      }
    },
  };
}
