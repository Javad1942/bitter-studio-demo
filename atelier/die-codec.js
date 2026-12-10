// The die has interleaved 16-bit vertex channels and a 16-bit index buffer.
// Group each channel's low and high delta bytes so gzip can reuse repeated runs.
// Copy the header, JSON, alignment bytes and vertex order without modification.
export function transformDie(buffer, decode) {
  const source = new DataView(buffer);
  const jsonEnd = 20 + source.getUint32(12, true);
  const json = new TextDecoder().decode(new Uint8Array(buffer, 20, jsonEnd - 20));
  const model = JSON.parse(json);
  const output = new DataView(buffer.slice(0));
  for (const view of model.bufferViews) {
    const start = jsonEnd + 8 + (view.byteOffset || 0);
    const stride = view.byteStride || 2;
    const count = view.byteLength / stride;
    if (stride % 2 || !Number.isInteger(count)) throw new Error('Unsupported die layout');
    for (let channel = 0; channel < stride; channel += 2) {
      let previous = 0;
      const low = start + channel * count;
      for (let i = 0; i < count; i++) {
        const offset = start + i * stride + channel;
        if (decode) {
          const zigzag = source.getUint8(low + i) | (source.getUint8(low + count + i) << 8);
          const delta = (zigzag >>> 1) ^ -(zigzag & 1);
          previous = (previous + delta) & 0xffff;
          output.setUint16(offset, previous, true);
        } else {
          const value = source.getUint16(offset, true);
          const delta = (value - previous) << 16 >> 16;
          const zigzag = (delta << 1) ^ (delta >> 15);
          output.setUint8(low + i, zigzag);
          output.setUint8(low + count + i, zigzag >>> 8);
          previous = value;
        }
      }
    }
  }
  return output.buffer;
}
