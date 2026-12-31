import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  createDemoState,
  DEMO_ATTACHED,
  DEMO_EMULATORS,
  DEMO_EMULATORS_UP,
  DEMO_OUTPUT,
  DEMO_RUNNING,
} from "./createDemoState";
import { drawScreens } from "./drawScreens";
import { playVideos } from "./playVideos";

interface IDemo {
  url: string;
  stop: () => Promise<void>;
}

const HOST_TOKEN = "demo-machine";

/** Runs the built program with a made-up fleet, behind a stand-in for the proxy that signs the owner in. */
export async function startDemo(program: string, port: number): Promise<IDemo> {
  const home = await mkdtemp(join(tmpdir(), "android-fleet-demo-"));
  const [apiPort = 0, pagePort = 0] = [await freePort(), await freePort()];
  const url = `http://127.0.0.1:${port}`;
  const now = Date.now();
  await Bun.write(join(home, "state.json"), JSON.stringify(createDemoState(now, sha256(HOST_TOKEN))));
  await Bun.write(join(home, "loans/demo-run/2.out"), DEMO_OUTPUT);
  const { pictures, video } = await drawScreens();
  for (const [name, picture] of pictures) await Bun.write(join(home, name), picture);

  const server = Bun.spawn(
    [program, "server", "run", "--data-dir", home, "--public-url", url].concat([
      "--api-port",
      String(apiPort),
      "--page-port",
      String(pagePort),
    ]),
    { stdout: "ignore", stderr: "inherit" },
  );
  const host = `http://127.0.0.1:${apiPort}/api/cli/host`;
  const headers = { authorization: `Bearer ${HOST_TOKEN}` };
  const videos = playVideos(
    (serial, packets) => fetch(`${host}/phones/${serial}/video`, { method: "POST", headers, body: packets }),
    video,
  );
  // A machine has to report its phones, or the server takes it for unplugged.
  const report = async (): Promise<void> => {
    const answer = await fetch(`${host}/sync`, {
      method: "POST",
      headers: { ...headers, "content-type": "application/json" },
      body: JSON.stringify({
        version: "0.1.0",
        attached: DEMO_ATTACHED,
        running: DEMO_RUNNING,
        emulators: DEMO_EMULATORS,
        emulators_up: DEMO_EMULATORS_UP,
      }),
    }).catch(() => undefined);
    if (answer?.ok) videos.show((await answer.json()).watched ?? []);
  };
  const reports = setInterval(() => void report(), 1_000);
  const proxy = Bun.serve({
    hostname: "127.0.0.1",
    port,
    fetch(request) {
      const { pathname, search } = new URL(request.url);
      const headers = new Headers(request.headers);
      headers.set("x-forwarded-user", "owner");
      return fetch(`http://127.0.0.1:${pagePort}${pathname}${search}`, {
        method: request.method,
        headers,
        body: request.body,
        decompress: false,
        // A page that closes a video must reach the server.
        signal: request.signal,
      });
    },
  });
  await waitFor(`http://127.0.0.1:${pagePort}/health`);
  await report();
  return {
    url,
    async stop() {
      clearInterval(reports);
      videos.show([]);
      await proxy.stop(true);
      server.kill();
      await server.exited;
      await rm(home, { recursive: true });
    },
  };
}

function sha256(text: string): string {
  return new Bun.CryptoHasher("sha256").update(text).digest("hex");
}

async function freePort(): Promise<number> {
  const reservation = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: () => new Response() });
  const { port } = reservation;
  await reservation.stop(true);
  if (port === undefined) throw new Error("There is no free port");
  return port;
}

async function waitFor(url: string): Promise<void> {
  for (let attempt = 0; attempt < 100; attempt++) {
    const response = await fetch(url).catch(() => undefined);
    if (response?.ok) return;
    await Bun.sleep(100);
  }
  throw new Error(`${url} did not answer`);
}
