import { fn } from "storybook/test";
import { createLiveStore } from "../../lib/createLiveStore";
import { RequestError } from "../../lib/RequestError";
import { encodeClip } from "../../../scripts/encodeClip";
import type {
  Trouble,
  ByteStream,
  FleetAnswer,
  IAccess,
  IFleet,
  IFleetApi,
  ILiveStore,
  ILoan,
  IPhone,
  ISignIn,
  IStep,
} from "../../types";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const NOW = Date.now();
const FIXTURE_SCREEN = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 240"><rect width="108" height="240" fill="#23395b"/><circle cx="54" cy="90" r="24" fill="#f2c14e"/></svg>',
)}`;

export function factory_phone(change: Partial<IPhone> = {}): IPhone {
  return {
    serial: "A1B2C3D4",
    name: "pixel-7a",
    machine: "workshop",
    status: "Ready",
    tone: "good",
    trouble: "",
    paused: false,
    isolated: false,
    facts: {
      model: "Pixel 7a",
      android: "16",
      sdk: 36,
      abis: ["arm64-v8a"],
      gpu: "Mali-G710",
      features: ["android.hardware.nfc", "android.hardware.camera", "android.software.webview"],
      width: 1080,
      height: 2400,
      ram_mb: 7_400,
      build: "BP4A.251205.006",
      patch: "2025-12-05",
    },
    battery: { level: 84, temp: 291, charging: true },
    loan: "",
    shot_at: NOW - 5 * MINUTE,
    seen_at: 0,
    emulator: "",
    ...change,
  };
}

export function factory_loan(change: Partial<ILoan> = {}): ILoan {
  return {
    id: "loan-1",
    owner: "codex",
    task: "Test the new map screen",
    status: "Using the phone",
    tone: "busy",
    state: "active",
    phone: "pixel-7a",
    wants: "arm64-v8a, nfc",
    reason: "",
    ask: null,
    created_at: NOW - 14 * MINUTE,
    granted_at: NOW - 12 * MINUTE,
    ended_at: 0,
    due_at: NOW + 18 * MINUTE,
    place: 0,
    doing: "Run tests",
    taken: false,
    ...change,
  };
}

export function factory_step(change: Partial<IStep> = {}): IStep {
  return {
    n: 1,
    title: "Run the tests",
    status: "12 passed, 0 failed",
    tone: "good",
    error: "",
    failures: [],
    has_output: true,
    has_picture: false,
    started_at: NOW - 10 * MINUTE,
    ended_at: NOW - 8 * MINUTE,
    ...change,
  };
}

export function factory_signIn(change: Partial<ISignIn> = {}): ISignIn {
  return { code: "BCDF-9GHJ", name: "laptop", host: false, created_at: NOW - MINUTE, ...change };
}

export function factory_access(change: Partial<IAccess> = {}): IAccess {
  return {
    id: "access-1",
    name: "laptop",
    host: false,
    outside: false,
    key: false,
    created_at: NOW - 48 * HOUR,
    used_at: NOW - 3 * HOUR,
    ...change,
  };
}

export function factory_fleet(change: Partial<IFleet> = {}): IFleet {
  return {
    version: "0.1.0",
    phones: [
      factory_phone({ status: "On loan", tone: "busy", loan: "loan-1" }),
      factory_phone({ serial: "E5F6", name: "pixel-9", shot_at: 0 }),
    ],
    machines: [{ name: "workshop", online: true, version: "0.1.0", seen_at: 0, error: "", emulators: "" }],
    new_phones: [],
    loans: [
      factory_loan(),
      factory_loan({
        id: "loan-2",
        owner: "claude",
        task: "",
        status: "Returned",
        tone: "good",
        state: "ended",
        ended_at: NOW - 2 * MINUTE,
      }),
    ],
    access: [factory_access({ id: "host-1", name: "workshop", host: true }), factory_access()],
    sign_ins: [],
    ...change,
  };
}

/** What a phone says at the first look, and not again. */
export const fixture_troubles: Trouble[] = ["The phone could not send its picture: Could not create a video encoder"];

/** A live phone: a short clip, and then the connection stays open. With `trouble`, the server's words for no picture. */
export function factory_videoStream(trouble?: string): ByteStream {
  return new ReadableStream({
    async start(controller) {
      if (trouble) {
        controller.enqueue(createMessage(0, new TextEncoder().encode(JSON.stringify({ trouble }))));
        return;
      }
      const packets = await encodeClip({ moving: FIXTURE_SCREEN, width: 216, height: 480, frames: 5 });
      for (const packet of packets) controller.enqueue(createMessage(1, Uint8Array.fromHex(packet)));
    },
  });
}

function createMessage(kind: number, content: Uint8Array): Uint8Array {
  const message = new Uint8Array(5 + content.length);
  message[0] = kind;
  new DataView(message.buffer).setUint32(1, content.length);
  message.set(content, 5);
  return message;
}

/** A server that agrees to everything and has one failed step to show. */
export const fixture_api: IFleetApi = {
  loadFleet: fn(async () => factory_fleet()),
  loadSteps: fn(async () => ({
    steps: [
      factory_step(),
      factory_step({
        n: 2,
        status: "11 passed, 1 failed",
        tone: "warn",
        failures: ["MapTest#zooms: expected 3 but was 2"],
        error: "",
      }),
      factory_step({ n: 3, title: "Take a screenshot", status: "Done", has_output: false, has_picture: true }),
    ],
  })),
  loadOutput: fn(async () => ({ text: "OK (12 tests)", isCut: false })),
  addPhone: fn(async () => factory_fleet()),
  renamePhone: fn(async () => factory_fleet()),
  pausePhone: fn(async () => factory_fleet()),
  removePhone: fn(async () => factory_fleet({ phones: [] })),
  takePicture: fn(async () => factory_fleet()),
  takeOver: fn(async () => factory_fleet()),
  sendGestures: fn(async () => undefined),
  watchPhone: fn(async () => factory_videoStream()),
  endLoan: fn(async () => factory_fleet()),
  answerLoan: fn(async () => factory_fleet()),
  answerSignIn: fn(async () => factory_fleet()),
  removeAccess: fn(async () => factory_fleet()),
  makeKey: fn(async () => "fleet-key-example"),
  phonePictureUrl: () => FIXTURE_SCREEN,
  stepPictureUrl: () => FIXTURE_SCREEN,
};

/** A server that refuses every change. */
export const fixture_refusingApi: IFleetApi = {
  ...fixture_api,
  renamePhone: fn(() => Promise.reject(new RequestError("Another phone has that name."))),
  pausePhone: fn(() => Promise.reject(new RequestError("There is no such phone."))),
  answerSignIn: fn(() => Promise.reject(new RequestError("That code is no longer waiting."))),
  makeKey: fn(() => Promise.reject(new RequestError("Another key has that name."))),
  takeOver: fn(() => Promise.reject(new RequestError("pixel-7a is not connected."))),
  sendGestures: fn(() => Promise.reject(new RequestError("Take over the phone before you use it."))),
};

/** A store whose loads give each answer in turn, then the last one again. An error is a failed load. */
export function factory_store(...answers: FleetAnswer[]): ILiveStore<IFleet> {
  let next = 0;
  return createLiveStore(async () => {
    const answer = answers[Math.min(next++, answers.length - 1)];
    if (!answer || answer instanceof Error) throw answer;
    return answer;
  }, document);
}
