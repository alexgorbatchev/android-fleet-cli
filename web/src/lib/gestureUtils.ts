import type { IGesture, IKeyPress, IPoint, ISize } from "../types";

const SHIFT = 0x1;
const CONTROL = 0x1000;
const LETTER_A = 29;
const KEYS: Partial<Record<string, number>> = {
  ArrowUp: 19,
  ArrowDown: 20,
  ArrowLeft: 21,
  ArrowRight: 22,
  Enter: 66,
  Backspace: 67,
  PageUp: 92,
  PageDown: 93,
  Delete: 112,
  Home: 122,
  End: 123,
  // Android's way out of anything.
  Escape: 4,
};

/** What a key does on the phone; `undefined` for a key that stays with the browser. */
export function gestureOfKey({ key, shiftKey, ctrlKey, metaKey, altKey }: IKeyPress): IGesture | undefined {
  const isCommand = ctrlKey || metaKey;
  const code = KEYS[key];
  if (code !== undefined) {
    return { kind: "key", key: code, meta: (shiftKey ? SHIFT : 0) | (isCommand ? CONTROL : 0) };
  }
  // Pasting is left to the browser, which then hands over what is on this computer's clipboard.
  if (isCommand && !altKey) {
    return /^[acxyz]$/i.test(key)
      ? { kind: "key", key: LETTER_A + key.toLowerCase().charCodeAt(0) - 97, meta: CONTROL | (shiftKey ? SHIFT : 0) }
      : undefined;
  }
  return [...key].length === 1 ? { kind: "text", text: key } : undefined;
}

/** The pixel of a picture under a point of the box that the picture is fitted into. It can lie outside. */
export function placeInPicture({ x, y }: IPoint, box: ISize, picture: ISize): IPoint {
  const scale = Math.min(box.width / picture.width, box.height / picture.height);
  return {
    x: Math.round((x - (box.width - picture.width * scale) / 2) / scale),
    y: Math.round((y - (box.height - picture.height * scale) / 2) / scale),
  };
}

export function isInside({ x, y }: IPoint, { width, height }: ISize): boolean {
  return x >= 0 && y >= 0 && x < width && y < height;
}

/** The nearest point of a picture, for a finger that left it while down. */
export function keepInside({ x, y }: IPoint, { width, height }: ISize): IPoint {
  return { x: Math.min(Math.max(x, 0), width - 1), y: Math.min(Math.max(y, 0), height - 1) };
}
