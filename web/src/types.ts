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
