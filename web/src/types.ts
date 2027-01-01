export type Tone = "good" | "busy" | "warn" | "off";
export type Link = "offline" | "unauthorized" | "no_permission" | "online";
export type LoanState = "waiting" | "preparing" | "active" | "cleaning" | "ended";
type AskState = "waiting" | "approved" | "refused";

/** The answer of `/api/fleet`. The server words every state, so the page and the CLI agree. Times are Unix milliseconds. */
export interface IFleet {
  version: string;
  phones: IPhone[];
  machines: IMachine[];
  new_phones: INewPhone[];
  loans: ILoan[];
  access: IAccess[];
  sign_ins: ISignIn[];
}

export interface IPhone {
  serial: string;
  name: string;
  machine: string;
  status: string;
  tone: Tone;
  trouble: string;
  paused: boolean;
  isolated: boolean;
  facts: IFacts | null;
  battery: IBattery | null;
  loan: string;
  shot_at: number;
  seen_at: number;
  /** Its Android version when it is an emulator, which lasts for one loan; empty for a real phone. */
  emulator: string;
}

interface IFacts {
  model: string;
  android: string;
  sdk: number;
  abis: string[];
  gpu: string;
  features: string[];
  width: number;
  height: number;
  ram_mb: number;
  build: string;
  patch: string;
}

interface IBattery {
  level: number;
  /** Tenths of a degree Celsius. */
  temp: number;
  charging: boolean;
}

export interface ILoan {
  id: string;
  owner: string;
  task: string;
  reference?: string;
  taken_by?: string;
  taken_task?: string;
  taken_reference?: string;
  status: string;
  tone: Tone;
  state: LoanState;
  phone: string;
  wants: string;
  reason: string;
  ask: IAsk | null;
  created_at: number;
  granted_at: number;
  ended_at: number;
  due_at: number;
  place: number;
  doing: string;
  /** The owner has the phone in their own hands. */
  taken: boolean;
}

export interface IPhoneUse {
  task: string;
  reference: string;
}

interface IAsk {
  ms: number;
  why: string;
  state: AskState;
}

export interface INewPhone {
  serial: string;
  model: string;
  machine: string;
  link: Link;
}

export interface IMachine {
  name: string;
  online: boolean;
  version: string;
  seen_at: number;
  error: string;
  /** The emulators it can run, in words; empty when it runs none. */
  emulators: string;
}

export interface IAccess {
  id: string;
  name: string;
  host: boolean;
  outside: boolean;
  key: boolean;
  created_at: number;
  used_at: number;
}

export interface ISignIn {
  code: string;
  name: string;
  host: boolean;
  created_at: number;
}

/** The answer of `/api/loans/{id}`. */
export interface ISteps {
  steps: IStep[];
}

export interface IStep {
  n: number;
  title: string;
  status: string;
  tone: Tone;
  error: string;
  failures: string[];
  has_output: boolean;
  has_picture: boolean;
  started_at: number;
  ended_at: number;
}

/** A piece of what a job printed. */
export interface IOutput {
  text: string;
  isCut: boolean;
}

/** Everything the page asks of the server. */
export interface IFleetApi {
  loadFleet: () => Promise<IFleet>;
  loadSteps: (loan: string) => Promise<ISteps>;
  loadOutput: (loan: string, step: number) => Promise<IOutput>;
  addPhone: (serial: string, name: string) => Promise<IFleet>;
  renamePhone: (serial: string, name: string) => Promise<IFleet>;
  pausePhone: (serial: string, isPaused: boolean) => Promise<IFleet>;
  removePhone: (serial: string) => Promise<IFleet>;
  takePicture: (serial: string) => Promise<IFleet>;
  /** Hands a phone to the owner as it is. Ends the loan that has it. */
  takeOver: (serial: string, purpose: IPhoneUse) => Promise<IFleet>;
  sendGestures: (serial: string, gestures: IGesture[]) => Promise<void>;
  /** Everything the server says about a phone's screen until `signal` ends it. */
  watchPhone: (serial: string, signal: AbortSignal) => Promise<ByteStream>;
  endLoan: (loan: string) => Promise<IFleet>;
  answerLoan: (loan: string, isApproved: boolean) => Promise<IFleet>;
  answerSignIn: (code: string, isApproved: boolean, isOutside: boolean) => Promise<IFleet>;
  removeAccess: (id: string) => Promise<IFleet>;
  makeKey: (name: string) => Promise<string>;
  phonePictureUrl: (phone: IPhone) => string;
  stepPictureUrl: (loan: string, step: number) => string;
}

/** Of a component that shows one loan. */
export interface ILoanProps {
  loan: ILoan;
}

/** Of a component that shows one phone, and the loan that has it. */
export interface IPhoneProps {
  phone: IPhone;
  loan?: ILoan;
}

/** Of a tab's content. */
export interface IFleetPanelProps {
  fleet: IFleet;
}

export interface ILiveSnapshot<Data> {
  data: Data | undefined;
  error: unknown;
  isFetching: boolean;
}

export type Listener = () => void;
export type Bytes = Uint8Array<ArrayBuffer>;
export type ByteStream = ReadableStream<Uint8Array>;
export type Check = () => boolean;

export type Load<Data> = () => Promise<Data>;

/** The server's words for a request it refused. */
export interface IServerError {
  message: string;
}

export interface IKeyMade {
  token: string;
}

/** What a test's server says when the page loads: a fleet, or a failure. */
export type FleetAnswer = IFleet | Error;

export type ResponseFactory = () => Response;

export type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

export interface ILiveStore<Data> {
  getSnapshot: () => ILiveSnapshot<Data>;
  subscribe: (onChange: Listener) => Listener;
  refetch: () => Promise<void>;
  /** Shows newer data at once, and drops an answer that was asked for before it. */
  replace: (data: Data) => void;
}

/** The part of `document` that says whether anyone is looking at the page. */
export interface IVisibilitySource {
  readonly hidden: boolean;
  addEventListener: (type: "visibilitychange", listener: Listener) => void;
  removeEventListener: (type: "visibilitychange", listener: Listener) => void;
}

type GestureKind = "down" | "move" | "up" | "wheel" | "key" | "text";

/** Something the owner does to a phone. A place is in the pixels of a video that is `w` by `h`. */
export interface IGesture extends Partial<IPoint> {
  kind: GestureKind;
  /** Tells fingers apart. */
  finger?: number;
  w?: number;
  h?: number;
  /** How far a wheel was turned; up is positive. */
  steps?: number;
  /** Android's number for a key, and for the Shift and Control held with it. */
  key?: number;
  meta?: number;
  text?: string;
}

export interface IKeyPress {
  key: string;
  shiftKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}

export type SendGestures = (gestures: IGesture[]) => Promise<void>;
export type Act = (gesture: IGesture) => void;
export type OnFailure = (error: unknown) => void;

export interface IPoint {
  x: number;
  y: number;
}

export interface ISize {
  width: number;
  height: number;
}

/** What the server sends a page that watches a phone. */
export type LiveMessage = { kind: "note"; note: ILiveNote } | { kind: "video"; packet: VideoPacket };

/** Why there is no picture. */
export type Trouble = string;

interface ILiveNote {
  trouble?: Trouble;
}

/** A piece of video. A change needs every piece since the last whole picture, which needs the settings. */
export type VideoPacket = { kind: "size" } | { kind: "settings" | "key" | "change"; data: Uint8Array<ArrayBuffer> };

export type MessageReader = (chunk: Uint8Array) => LiveMessage[];

/** Where a video is drawn. */
export interface ISurface {
  canvas: HTMLCanvasElement | null;
}

export interface IPlayer {
  take: (packet: VideoPacket) => void;
  close: () => void;
}

export interface IPlayerEvents {
  onShown: Listener;
  onBroken: Listener;
}

export type PlayerFactory = (surface: ISurface, events: IPlayerEvents) => IPlayer;

export interface ILiveVideoSnapshot {
  state: "connecting" | "waiting" | "showing" | "failed";
  /** What keeps the picture away; empty when nothing is known to. */
  message: string;
}

export type Watch = (signal: AbortSignal) => Promise<ByteStream>;

/** The live picture of one phone. It runs for as long as someone listens and looks. */
export interface ILiveVideo {
  getSnapshot: () => ILiveVideoSnapshot;
  subscribe: (onChange: Listener) => Listener;
  show: (canvas: HTMLCanvasElement | null) => void;
  restart: () => void;
}

/** A row of the tree of features. */
export interface IFeatureNode {
  id: string;
  name: string;
  /** How many features it stands for, with everything inside it. */
  count: number;
  children: IFeatureNode[];
}

/** What the address that opened the page said. */
export interface ILink {
  /** The sign-in it is about. */
  code?: string;
  address: string;
}
