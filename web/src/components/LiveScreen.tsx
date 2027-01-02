import {
  useCallback,
  useRef,
  useSyncExternalStore,
  type ClipboardEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type WheelEvent,
} from "react";
import { RotateCcwIcon } from "lucide-react";
import { Button, Spinner, Stack, Text } from "@alexgorbatchev/shadcn";
import { PHONE_KEYS } from "../constants";
import { gestureOfKey, isInside, keepInside, placeInPicture } from "../lib/gestureUtils";
import type { Act, IGesture, ILiveVideo, IPoint, ISize } from "../types";

interface ILiveScreenProps {
  name: string;
  video: ILiveVideo;
  /** The size of the phone's screen, which keeps its place until the first picture. */
  shape?: ISize | null;
  /** Passes on what the owner does; missing while they only watch. */
  act?: Act;
  canUsePhone?: boolean;
  onAspectRatioChange?: (aspectRatio: number) => void;
}

type ScreenEvent = MouseEvent<HTMLCanvasElement>;

/** How far a wheel moves for one of the phone's steps, in pixels. */
const WHEEL_STEP = 60;
const FINGERS = 10;
const USUAL_SHAPE: ISize = { width: 9, height: 20 };
const SCREEN_STATUS = {
  connecting: "Connecting…",
  waiting: "Waiting for the phone’s screen",
  failed: "No picture",
};

/** The phone's live picture. In the owner's hands it takes taps, swipes, the wheel and the keyboard. */
export function LiveScreen({
  name,
  video,
  shape,
  act,
  canUsePhone,
  onAspectRatioChange,
}: ILiveScreenProps): ReactElement {
  const { show, restart, subscribe, getSnapshot } = video;
  const { state, message } = useSyncExternalStore(subscribe, getSnapshot);
  const wakeHint = act
    ? "Press Power in the phone controls to wake the screen."
    : canUsePhone
      ? "Select Use this phone to wake it remotely."
      : "Wake the phone in person to see its screen.";
  const { width, height } = shape ?? USUAL_SHAPE;
  const fingers = useRef<number[]>([]);
  const wheel = useRef(0);
  const bindCanvas = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      show(canvas);
      if (!canvas) return;
      // The decoder updates the canvas dimensions when a stream starts or rotates.
      const dimensions = new MutationObserver(() => onAspectRatioChange?.(canvas.width / canvas.height));
      dimensions.observe(canvas, { attributes: true, attributeFilter: ["width", "height"] });
      return () => {
        dimensions.disconnect();
        show(null);
      };
    },
    [show, onAspectRatioChange],
  );

  const at = (event: ScreenEvent): IPoint => {
    const canvas = event.currentTarget;
    const box = canvas.getBoundingClientRect();
    return placeInPicture({ x: event.clientX - box.left, y: event.clientY - box.top }, box, canvas);
  };
  const touch = (kind: IGesture["kind"], finger: number, event: PointerEvent<HTMLCanvasElement>): void => {
    const { width: w, height: h } = event.currentTarget;
    act?.({ kind, finger, ...keepInside(at(event), event.currentTarget), w, h });
  };
  const press = (event: PointerEvent<HTMLCanvasElement>): void => {
    if (!act || !isInside(at(event), event.currentTarget)) return;
    // The way back is on the right button, as in other programs that show a phone.
    if (event.button === 2) act({ kind: "key", key: PHONE_KEYS.back });
    if (event.button !== 0) return;
    const free = Array.from({ length: FINGERS }, (_, finger) => finger).find((finger) => !(finger in fingers.current));
    if (free === undefined) return;
    fingers.current[free] = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    touch("down", free, event);
  };
  const move = (event: PointerEvent<HTMLCanvasElement>): void => {
    const finger = fingers.current.indexOf(event.pointerId);
    if (finger >= 0) touch("move", finger, event);
  };
  const lift = (event: PointerEvent<HTMLCanvasElement>): void => {
    const finger = fingers.current.indexOf(event.pointerId);
    if (finger < 0) return;
    delete fingers.current[finger];
    touch("up", finger, event);
  };
  const turn = (event: WheelEvent<HTMLCanvasElement>): void => {
    const place = at(event);
    if (!act || !isInside(place, event.currentTarget)) return;
    wheel.current -= event.deltaY;
    const steps = Math.trunc(wheel.current / WHEEL_STEP);
    if (steps === 0) return;
    wheel.current -= steps * WHEEL_STEP;
    act({ kind: "wheel", ...place, w: event.currentTarget.width, h: event.currentTarget.height, steps });
  };
  const type = (event: KeyboardEvent): void => {
    const gesture = act && gestureOfKey(event);
    if (!gesture) return;
    event.preventDefault();
    // Escape goes back on the phone instead of closing the view.
    event.stopPropagation();
    act(gesture);
  };
  const paste = (event: ClipboardEvent): void => {
    const text = event.clipboardData.getData("text/plain");
    if (text) act?.({ kind: "text", text });
  };

  return (
    <div className="relative size-full overflow-hidden" data-testid="LiveScreen">
      <canvas
        ref={bindCanvas}
        width={width}
        height={height}
        className={`block size-full object-contain outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset ${act ? "cursor-pointer touch-none select-none" : ""}`}
        role={act ? "application" : "img"}
        aria-label={act ? `Screen of ${name}. Click it to use the phone.` : `Live screen of ${name}`}
        tabIndex={act ? 0 : undefined}
        onPointerDown={press}
        onPointerMove={move}
        onPointerUp={lift}
        onPointerCancel={lift}
        onWheel={turn}
        onKeyDown={type}
        onPaste={paste}
        onContextMenu={(event) => act && event.preventDefault()}
      />
      {state !== "showing" && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-background/80 p-panel text-center"
          role="status"
        >
          <Stack gap="control" align="center">
            {state === "connecting" && <Spinner aria-hidden="true" />}
            <Text>{SCREEN_STATUS[state]}</Text>
            {state === "waiting" && (
              <Text size="sm" tone="muted">
                The phone may be asleep. {wakeHint}
              </Text>
            )}
            {message && (
              <Text size="sm" tone="muted">
                {message}
              </Text>
            )}
            {state !== "connecting" && (
              <Button variant="outline" size="xs" data-live-button="" onClick={restart}>
                <RotateCcwIcon aria-hidden="true" data-icon="inline-start" />
                Try again
              </Button>
            )}
          </Stack>
        </div>
      )}
    </div>
  );
}
