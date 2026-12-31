import { runStories } from "@alexgorbatchev/storybook-test-runner-bun";
import { createCoverageMap } from "istanbul-lib-coverage";

const MINIMUM = 90;
const reservation = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: () => new Response() });
const url = `http://127.0.0.1:${reservation.port}`;
await reservation.stop(true);

const storybook = Bun.spawn(
  [
    "bun",
    "--bun",
    "run",
    "storybook",
    "dev",
    "--ci",
    "--host",
    "127.0.0.1",
    "--port",
    new URL(url).port,
    "--exact-port",
  ],
  { stdout: Bun.file("coverage/storybook.log"), stderr: Bun.file("coverage/storybook.err.log") },
);
try {
  await waitForStorybook();
  const results = await runStories({
    url,
    workers: 6,
    timeout: 15_000,
    preVisit: (page) => page.emulateMedia({ reducedMotion: "reduce" }),
    coverageDirectory: "coverage/stories",
    coverageFilter: "**/src/components/*.tsx",
    onStoryResult: ({ story, error }) => {
      if (error) console.error(`${story.title}: ${story.name}\n${error}\n`);
    },
  });
  const failures = results.filter(({ error }) => error);
  console.log(`${results.length - failures.length} of ${results.length} stories passed`);

  const coverage = createCoverageMap(await Bun.file("coverage/stories/coverage-final.json").json());
  const { lines, functions } = coverage.getCoverageSummary();
  console.log(`Component coverage: ${lines.pct}% of lines, ${functions.pct}% of functions`);
  const isCovered = lines.pct >= MINIMUM && functions.pct >= MINIMUM;
  if (!isCovered) console.error(`Component coverage must be at least ${MINIMUM}%`);
  if (failures.length > 0 || !isCovered) process.exitCode = 1;
} finally {
  storybook.kill();
  await storybook.exited;
}

async function waitForStorybook(): Promise<void> {
  const deadline = Date.now() + 90_000;
  while (Date.now() < deadline && storybook.exitCode === null) {
    const response = await fetch(`${url}/index.json`).catch(() => undefined);
    if (response?.ok) return;
    await Bun.sleep(200);
  }
  throw new Error("Storybook did not start; see coverage/storybook.err.log");
}
