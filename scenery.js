import * as T from "three";
import { addBatch, batch } from "./geometry.js";

let worker;
function compile(data) {
  return new Promise((resolve, reject) => {
    worker ??= new Worker(new URL("./mesh.worker.js", import.meta.url), {
      type: "module",
    });
    const timeout = setTimeout(() => fail("City worker timed out"), 10000);
    function fail(reason) {
      clearTimeout(timeout);
      worker.terminate();
      worker = null;
      reject(reason);
    }
    worker.onerror = (e) => {
      e.preventDefault();
      fail(e.message);
    };
    worker.onmessage = ({ data }) => {
      clearTimeout(timeout);
      if (data.error) fail(data.error);
      else resolve(data);
    };
    worker.postMessage(data);
  });
}

// Each primitive is sent once per material, even when a street uses it hundreds
// of times. The worker transforms the vertices and bakes lighting and wind.
function describe(objects, lit) {
  const ids = new Map(),
    templates = [],
    instances = [];
  const normal = new T.Matrix3();
  for (const obj of objects) {
    if (!!obj.material.isMeshBasicMaterial === lit) continue;
    const geo = obj.geometry;
    if (!ids.has(geo)) {
      ids.set(geo, templates.length);
      templates.push({
        position: geo.attributes.position.array,
        normal: geo.attributes.normal.array,
        index: geo.index?.array,
      });
    }
    obj.updateMatrix();
    instances.push({
      id: ids.get(geo),
      transform: [
        ...obj.matrix.elements,
        ...normal.getNormalMatrix(obj.matrix).elements,
        ...obj.material.color.toArray(),
        ...(obj.flex ?? [0, 0]),
      ],
    });
  }
  return { templates, instances, lit };
}

export async function assembleCity(group, wind) {
  const start = performance.now();
  const data = [true, false].map((lit) => describe(group.children, lit));
  const submitted = performance.now();
  let result;
  try {
    result = await compile(data);
  } catch (error) {
    console.warn("Using local city geometry", error);
    batch(group, wind);
    return;
  }
  group.clear();
  result.forEach(({ vertices, indices }, i) => {
    if (!indices.length) return;
    const geometry = new T.BufferGeometry();
    const buffer = new T.InterleavedBuffer(vertices, 10);
    for (const [key, offset] of [
      ["position", 0],
      ["normal", 3],
      ["color", 6],
      ["bend", 9],
    ])
      geometry.setAttribute(
        key,
        new T.InterleavedBufferAttribute(
          buffer,
          key === "bend" ? 1 : 3,
          offset,
        ),
      );
    geometry.setIndex(new T.BufferAttribute(indices, 1));
    addBatch(group, geometry, i, wind);
  });
  performance.measure("city-mesh", {
    start,
    detail: {
      submit: submitted - start,
      vertices: result.reduce((n, b) => n + b.vertices.length / 10, 0),
      indices: result.reduce((n, b) => n + b.indices.length, 0),
    },
  });
}
