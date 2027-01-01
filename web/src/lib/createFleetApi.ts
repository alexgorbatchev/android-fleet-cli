import { OUTPUT_BYTES } from "../constants";
import type { Fetch, IFleet, IFleetApi, IKeyMade, IServerError, ISteps } from "../types";
import { RequestError } from "./RequestError";

/** Talks to the server the page came from. */
export function createFleetApi(fetchUrl: Fetch): IFleetApi {
  const send = async (method: string, url: string, body?: object, signal?: AbortSignal): Promise<Response> => {
    const response = await fetchUrl(url, {
      method,
      headers: { "x-android-fleet": "1", ...(body && { "content-type": "application/json" }) },
      body: body && JSON.stringify(body),
      redirect: "manual",
      signal,
    }).catch(() => {
      throw new RequestError("The server is not responding.");
    });
    // The sign-in proxy answers an expired sign-in by sending the browser elsewhere.
    if (response.type === "opaqueredirect") throw new RequestError("You were signed out. Reload the page to sign in.");
    if (!response.ok) throw new RequestError(await readMessage(response));
    return response;
  };
  const load = async <Data>(url: string): Promise<Data> => (await send("GET", url)).json();
  const change = async (method: string, url: string, body?: object): Promise<IFleet> =>
    (await send(method, url, body)).json();
  const phoneUrl = (serial: string): string => `/api/phones/${encodeURIComponent(serial)}`;
  const loanUrl = (id: string): string => `/api/loans/${encodeURIComponent(id)}`;

  return {
    loadFleet: () => load<IFleet>("/api/fleet"),
    loadSteps: (loan) => load<ISteps>(loanUrl(loan)),
    async loadOutput(loan, step) {
      const streams = await Promise.all(
        ["out", "err"].map((stream) => send("GET", `${loanUrl(loan)}/jobs/${step}/${stream}?tail=${OUTPUT_BYTES}`)),
      );
      const texts = await Promise.all(streams.map((stream) => stream.text()));
      return {
        text: texts.filter((text) => text.length > 0).join("\n"),
        isCut: streams.some((stream) => Number(stream.headers.get("x-start")) > 0),
      };
    },
    addPhone: (serial, name) => change("POST", "/api/phones", { serial, name }),
    renamePhone: (serial, name) => change("PATCH", phoneUrl(serial), { name }),
    pausePhone: (serial, isPaused) => change("PATCH", phoneUrl(serial), { paused: isPaused }),
    removePhone: (serial) => change("DELETE", phoneUrl(serial)),
    takePicture: (serial) => change("POST", `${phoneUrl(serial)}/screen`),
    takeOver: (serial, purpose) => change("POST", `${phoneUrl(serial)}/take-over`, purpose),
    async sendGestures(serial, gestures) {
      await send("POST", `${phoneUrl(serial)}/gestures`, { gestures });
    },
    async watchPhone(serial, signal) {
      const { body } = await send("GET", `${phoneUrl(serial)}/video`, undefined, signal);
      if (!body) throw new RequestError("The server sent no picture.");
      return body;
    },
    endLoan: (loan) => change("DELETE", loanUrl(loan)),
    answerLoan: (loan, isApproved) => change("POST", `${loanUrl(loan)}/answer`, { approve: isApproved }),
    answerSignIn: (code, isApproved, isOutside) =>
      change("POST", `/api/sign-ins/${encodeURIComponent(code)}`, { approve: isApproved, outside: isOutside }),
    removeAccess: (id) => change("DELETE", `/api/access/${encodeURIComponent(id)}`),
    async makeKey(name) {
      const { token }: IKeyMade = await (await send("POST", "/api/keys", { name })).json();
      return token;
    },
    phonePictureUrl: ({ serial, shot_at }) => `${phoneUrl(serial)}/screen?taken=${shot_at}`,
    stepPictureUrl: (loan, step) => `${loanUrl(loan)}/jobs/${step}/png`,
  };
}

async function readMessage(response: Response): Promise<string> {
  try {
    const { message }: IServerError = await response.json();
    return message;
  } catch {
    return `The server answered with an error (${response.status}).`;
  }
}
