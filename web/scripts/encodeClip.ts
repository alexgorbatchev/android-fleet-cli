interface IClip {
  /** The address of the picture that moves. */
  moving: string;
  /** The address of a picture that stays above it. */
  still?: string;
  width: number;
  height: number;
  frames: number;
}

/**
 * Makes a made-up phone's video in a browser. Gives the packets in the server's form, as hexadecimal text: the size,
 * the settings, a whole picture, and then changes. Scripts run this inside a page, so it uses nothing outside itself.
 */
export async function encodeClip({ moving, still, width, height, frames }: IClip): Promise<string[]> {
  const load = async (source: string): Promise<HTMLImageElement> => {
    const image = new Image();
    image.src = source;
    await image.decode();
    return image;
  };
  const head = (flags: number, first: number, second: number): Uint8Array => {
    const bytes = new Uint8Array(12);
    const view = new DataView(bytes.buffer);
    view.setUint8(0, flags);
    view.setUint32(4, first);
    view.setUint32(8, second);
    return bytes;
  };
  const packet = (flags: number, data: Uint8Array): string => `${head(flags, 0, data.length).toHex()}${data.toHex()}`;
  const packets = [head(0x80, width, height).toHex()];
  const failures: unknown[] = [];
  const encoder = new VideoEncoder({
    output(chunk) {
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      if (chunk.type !== "key") {
        packets.push(packet(0, data));
        return;
      }
      // The encoder puts the settings and the picture together; the picture is the block of type 5.
      const start = data.findIndex(
        (byte, at) => (byte & 0x1f) === 5 && data[at - 1] === 1 && data[at - 2] === 0 && data[at - 3] === 0,
      );
      packets.push(packet(0x40, data.slice(0, start - 4)), packet(0x20, data.slice(start - 4)));
    },
    error: (error) => failures.push(error),
  });
  encoder.configure({
    codec: "avc1.42001f",
    width,
    height,
    bitrate: 2_000_000,
    framerate: 15,
    latencyMode: "realtime",
    avc: { format: "annexb" },
  });
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot draw");
  const images = await Promise.all([moving, ...(still ? [still] : [])].map(load));
  for (let count = 0; count < frames; count++) {
    // There and back, so that the clip can start over without a jump.
    const shift = (1 - Math.cos((2 * Math.PI * count) / frames)) * 0.1;
    images.forEach((image, layer) => {
      if (layer > 0) context.drawImage(image, 0, 0, width, height);
      else context.drawImage(image, -shift * width, -shift * height, width * 1.2, height * 1.2);
    });
    const frame = new VideoFrame(canvas, { timestamp: Math.round((count * 1_000_000) / 15) });
    encoder.encode(frame, { keyFrame: count === 0 });
    frame.close();
  }
  await encoder.flush();
  encoder.close();
  if (failures.length > 0) throw failures[0];
  return packets;
}
