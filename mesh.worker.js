import url from "./rust/city.wasm?url";

async function load() {
  const response = await fetch(url);
  if (!response.ok) throw Error("City kernel unavailable");
  return (await WebAssembly.instantiate(await response.arrayBuffer())).instance
    .exports;
}

function assemble(wasm, { templates, instances, lit }) {
  const stride = 30;
  let size = stride,
    count = 0,
    elements = 0;
  for (const shape of templates) {
    shape.offset = size;
    size += shape.position.length * 2 + (shape.index?.length ?? 0);
  }
  for (const { id } of instances) {
    const shape = templates[id];
    count += shape.position.length / 3;
    elements += shape.index?.length ?? shape.position.length / 3;
  }
  const ptr = wasm.reserve(size, count, elements);
  const input = new Float32Array(wasm.memory.buffer, ptr, size);
  for (const { offset, position, normal, index } of templates) {
    input.set(position, offset);
    input.set(normal, offset + position.length);
    if (index) input.set(index, offset + position.length * 2);
  }
  for (const { id, transform } of instances) {
    input.set(transform);
    const shape = templates[id];
    wasm.append(
      shape.offset,
      shape.position.length / 3,
      shape.index?.length ?? 0,
      lit,
    );
  }
  // Copy out of reusable Wasm memory once, transfer ownership to the renderer.
  return {
    vertices: new Float32Array(
      wasm.memory.buffer,
      wasm.vertices(),
      count * 10,
    ).slice(),
    indices: new Uint32Array(
      wasm.memory.buffer,
      wasm.indices(),
      elements,
    ).slice(),
  };
}

let kernel;
self.onmessage = async ({ data }) => {
  try {
    const wasm = await (kernel ??= load());
    const batches = data.map((batch) => assemble(wasm, batch));
    self.postMessage(
      batches,
      batches.flatMap((b) => [b.vertices.buffer, b.indices.buffer]),
    );
  } catch (e) {
    self.postMessage({ error: String(e) });
  }
};
