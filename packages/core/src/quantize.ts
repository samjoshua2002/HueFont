/**
 * Median-cut colour quantisation for small raw RGB(A) buffers (e.g. an 80×50 thumbnail).
 * Returns dominant colours with pixel counts, heaviest first.
 */
export function quantize(
  pixels: ArrayLike<number>,
  channels: 3 | 4,
  maxColors = 8,
): { rgb: [number, number, number]; count: number }[] {
  const points: [number, number, number][] = [];
  for (let i = 0; i + channels - 1 < pixels.length; i += channels) {
    if (channels === 4 && pixels[i + 3] < 128) continue;
    points.push([pixels[i], pixels[i + 1], pixels[i + 2]]);
  }
  if (points.length === 0) return [];

  type Box = [number, number, number][];
  const boxes: Box[] = [points];

  const range = (box: Box, c: number) => {
    let lo = 255;
    let hi = 0;
    for (const p of box) {
      if (p[c] < lo) lo = p[c];
      if (p[c] > hi) hi = p[c];
    }
    return hi - lo;
  };

  while (boxes.length < maxColors) {
    // Split the box with the widest channel range (weighted by population).
    let bestIndex = -1;
    let bestScore = 0;
    let bestChannel = 0;
    boxes.forEach((box, i) => {
      if (box.length < 2) return;
      for (let c = 0; c < 3; c++) {
        const score = range(box, c) * Math.sqrt(box.length);
        if (score > bestScore) {
          bestScore = score;
          bestIndex = i;
          bestChannel = c;
        }
      }
    });
    if (bestIndex < 0 || bestScore === 0) break;
    const box = boxes[bestIndex].sort((a, b) => a[bestChannel] - b[bestChannel]);
    const mid = box.length >> 1;
    boxes.splice(bestIndex, 1, box.slice(0, mid), box.slice(mid));
  }

  return boxes
    .filter((b) => b.length > 0)
    .map((box) => {
      const sum = [0, 0, 0];
      for (const p of box) {
        sum[0] += p[0];
        sum[1] += p[1];
        sum[2] += p[2];
      }
      return {
        rgb: [Math.round(sum[0] / box.length), Math.round(sum[1] / box.length), Math.round(sum[2] / box.length)] as [
          number,
          number,
          number,
        ],
        count: box.length,
      };
    })
    .sort((a, b) => b.count - a.count);
}
