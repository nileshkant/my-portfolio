// Static assets ignore Range requests, which Safari needs to play video.
export default {
  async fetch(request, env) {
    const full = await env.ASSETS.fetch(request);
    const type = full.headers.get("Content-Type") ?? "";
    if (full.status !== 200 || !type.startsWith("video/")) return full;

    const headers = new Headers(full.headers);
    headers.set("Accept-Ranges", "bytes");
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") ?? "");
    const ifRange = request.headers.get("If-Range");
    const stale = ifRange && ifRange !== headers.get("ETag");
    if (request.method !== "GET" || stale || !range || (!range[1] && !range[2]))
      return new Response(full.body, { status: 200, headers });

    const video = await full.arrayBuffer();
    const size = video.byteLength;
    const start = range[1] ? +range[1] : Math.max(0, size - +range[2]);
    const end = range[1] && range[2] ? Math.min(+range[2], size - 1) : size - 1;
    if (start > end) {
      headers.set("Content-Range", `bytes */${size}`);
      headers.delete("Content-Length");
      return new Response(null, { status: 416, headers });
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(end - start + 1));
    return new Response(video.slice(start, end + 1), { status: 206, headers });
  },
};
