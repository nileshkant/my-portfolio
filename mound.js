// Fan the overflow out around the boots in staggered rows. Each printed
// sheet supplies the artwork for one row, even if it landed off to the side.
export function paperMound(layer) {
  const rows = [];
  let size = 0,
    center = 0;
  function layout(row, i) {
    for (let j = 0; j < row.length; j++) {
      const el = row[j];
      const across = (j - 2) * 0.76 + (i % 2 ? 0.14 : -0.14);
      const height =
        0.06 +
        i * 0.285 * (1 - 0.16 * Math.abs(across)) +
        0.115 * Math.sin(i * 7 + j * 5);
      const tilt = 51 + 12 * Math.cos(j * 3.8 + i * 7);
      const spin =
        across * 19 +
        Math.sin(i * 14 + j * 4) * 31 +
        (j === 2 ? 0 : ((j + i) % 3) * 90);
      const ratio = size / 148;
      el.style.transform = `translate(${center + across * size}px,${-height * size}px) translate(-50%,-50%) scale(${ratio}) perspective(740px) rotateX(${tilt}deg) rotateZ(${spin}deg)`;
    }
  }
  function resize(x, scale) {
    center = x;
    size = scale;
    rows.forEach(layout);
  }
  function sync(sheets, calm) {
    const total = Math.min(6, Math.max(0, sheets.length - 1));
    while (rows.length > total) {
      for (const el of rows.pop()) {
        if (calm) el.remove();
        else
          el.animate(
            [{ opacity: 1 }, { translate: "0 -32px", opacity: 0, scale: 0.7 }],
            { duration: 360, fill: "forwards" },
          ).onfinish = () => el.remove();
      }
    }
    while (rows.length < total) {
      const i = rows.length,
        source = sheets[i + 1];
      const row = [];
      for (let j = 0; j < 5; j++) {
        const el =
          sheets[(i + 1 + j - 2 + sheets.length) % sheets.length].el.cloneNode(
            true,
          );
        el.className = "receipt loose heap";
        if ((i * 3 + j) % 5 === 1) el.classList.add("back");
        el.style.width = "196px";
        el.style.fontSize = "19px";
        el.style.zIndex = String(i * 5 + [0, 2, 4, 3, 1][j]);
        layer.append(el);
        row.push(el);
      }
      rows.push(row);
      layout(row, i);
      if (!calm)
        row.forEach((el, j) => {
          const dx = source.x - center - (j - 2) * size * 0.76;
          el.animate(
            [
              { translate: `${dx}px ${i * size * 0.25}px`, opacity: 0 },
              { translate: `${dx * 0.3}px -35px`, opacity: 1, offset: 0.56 },
              { translate: "0 0", opacity: 1 },
            ],
            {
              delay: Math.abs(j - 2) * 45,
              duration: 490,
              easing: "ease-out",
              fill: "backwards",
            },
          );
        });
    }
    return total / 6;
  }
  return { resize, sync };
}
