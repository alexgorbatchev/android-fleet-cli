import type { Act, IGesture, OnFailure, SendGestures } from "../types";

/**
 * Sends what the owner does in order, one request at a time. What happens during a request goes out together after it.
 */
export function createGestureQueue(send: SendGestures, onFailure: OnFailure): Act {
  let waiting: IGesture[] = [];
  let isSending = false;
  const flush = async (): Promise<void> => {
    isSending = true;
    try {
      while (waiting.length > 0) {
        const gestures = waiting;
        waiting = [];
        await send(gestures);
      }
    } catch (error) {
      waiting = [];
      onFailure(error);
    } finally {
      isSending = false;
    }
  };
  return (gesture) => {
    const last = waiting.at(-1);
    if (last && isSameMove(last, gesture)) waiting[waiting.length - 1] = gesture;
    else if (last?.kind === "text" && gesture.kind === "text") {
      waiting[waiting.length - 1] = { kind: "text", text: `${last.text}${gesture.text}` };
    } else waiting.push(gesture);
    if (!isSending) void flush();
  };
}

/** Only where a finger is now matters, not where it was on the way there. */
function isSameMove(last: IGesture, next: IGesture): boolean {
  return last.kind === "move" && next.kind === "move" && last.finger === next.finger;
}
