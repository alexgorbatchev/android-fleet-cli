/** A job's work in the server's JSON: a name, or a name with its details. */
type DemoWork = object | string;

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

export const DEMO_ATTACHED = [
  { serial: "DEMO7A", link: "online", model: "Pixel_7a", usb: "1-1" },
  { serial: "DEMO9", link: "online", model: "Pixel_9", usb: "1-2" },
  { serial: "DEMO8", link: "online", model: "Pixel_8", usb: "1-3" },
  { serial: "DEMONEW", link: "unauthorized", model: "", usb: "1-4" },
];

export const DEMO_RUNNING = [
  { loan: "demo-run", n: 3 },
  { loan: "demo-emulated", n: 1 },
];

export const DEMO_EMULATORS = { slots: 2, versions: ["17", "16"] };
export const DEMO_EMULATORS_UP = ["emulator-5640"];

export const DEMO_OUTPUT = `INSTRUMENTATION_STATUS: class=com.example.maps.MapScreenTest
INSTRUMENTATION_STATUS: test=opensAtHome
INSTRUMENTATION_STATUS_CODE: 0
INSTRUMENTATION_STATUS: class=com.example.maps.MapScreenTest
INSTRUMENTATION_STATUS: test=pinchZooms
INSTRUMENTATION_STATUS: stack=java.lang.AssertionError: expected 3 but was 2
INSTRUMENTATION_STATUS_CODE: -2
INSTRUMENTATION_CODE: -1
`;

/** What a phone says it can do, as long and as mixed as on a real one. */
const DEMO_FEATURES = [
  ..."audio.low_latency audio.output audio.pro bluetooth bluetooth_le camera camera.any camera.autofocus".split(" "),
  ..."camera.capability.manual_sensor camera.capability.raw camera.flash camera.front fingerprint".split(" "),
  ..."hardware_keystore location location.gps location.network microphone nfc nfc.any nfc.hce opengles.aep".split(" "),
  ..."screen.landscape screen.portrait sensor.accelerometer sensor.barometer sensor.compass sensor.gyroscope".split(
    " ",
  ),
  ..."sensor.light sensor.proximity strongbox_keystore telephony telephony.data telephony.euicc".split(" "),
  ..."telephony.euicc.mep telephony.ims touchscreen touchscreen.multitouch touchscreen.multitouch.distinct".split(" "),
  ..."usb.accessory usb.host vulkan.compute vulkan.level vulkan.version wifi wifi.aware wifi.direct wifi.rtt".split(
    " ",
  ),
]
  .map((name) => `android.hardware.${name}`)
  .concat(
    "app_widgets autofill credentials device_admin file_based_encryption midi picture_in_picture print webview"
      .split(" ")
      .map((name) => `android.software.${name}`),
    "ADAPTIVE_CHARGING PIXEL_EXPERIENCE QUICK_TAP".split(" ").map((name) => `com.google.android.feature.${name}`),
    "com.nxp.mifare",
  );

/** What the server would have saved after a morning of work, as its own JSON. */
export function createDemoState(now: number, hostHash: string): object {
  const loan = (change: object): object => ({
    access: "demo-laptop",
    want: {},
    ttl_ms: 24 * HOUR,
    limit_ms: 30 * MINUTE,
    renewed_at: now,
    baseline: [],
    ...change,
  });
  const ended = (id: string, minutesAgo: number, change: object): object =>
    loan({
      id,
      state: "ended",
      reason: "returned",
      created_at: now - minutesAgo * MINUTE,
      granted_at: now - minutesAgo * MINUTE,
      ended_at: now - (minutesAgo - 6) * MINUTE,
      ...change,
    });
  return {
    fleet: {
      machines: [{ name: "workshop", version: "0.1.0", seen_at: now, emulators: DEMO_EMULATORS }],
      phones: [
        createPhone(now, "DEMO7A", "pixel-7a", "Pixel 7a", "16", 36, "Mali-G710", { level: 84, temp: 312 }),
        createPhone(now, "DEMO9", "pixel-9", "Pixel 9", "16", 36, "Mali-G715", { level: 100, temp: 287 }),
        {
          ...createPhone(now, "DEMO8", "pixel-8", "Pixel 8", "15", 35, "Mali-G715", { level: 97, temp: 291 }),
          paused: true,
        },
        {
          ...createPhone(now, "DEMO6", "pixel-6", "Pixel 6", "14", 34, "Mali-G78", { level: 62, temp: 268 }),
          link: "offline",
          seen_at: now - 26 * HOUR,
        },
        {
          ...createPhone(
            now,
            "emulator-5640@workshop",
            "emulator-17",
            "sdk_gphone64_x86_64",
            "17",
            37,
            "SwiftShader",
            {},
          ),
          battery: null,
          emulator: "17",
          added_at: now - 3 * MINUTE,
        },
      ],
      loans: [
        ended("demo-old", 190, { owner: "claude", task: "Check the widget on Android 15", phone: "DEMO8" }),
        ended("demo-long", 95, {
          owner: "codex",
          task: "Profile scrolling",
          phone: "DEMO9",
          reason: "the time was up",
        }),
        loan({
          id: "demo-run",
          owner: "codex",
          task: "Test the new map screen with offline tiles",
          reference: "MAP-42",
          want: { abis: ["arm64-v8a"], features: ["nfc"] },
          state: "active",
          phone: "DEMO7A",
          created_at: now - 13 * MINUTE,
          granted_at: now - 12 * MINUTE,
          ask: { ms: 2 * HOUR, why: "The soak test needs the map to run for two hours.", state: "waiting" },
          jobs: createJobs(now),
        }),
        loan({
          id: "demo-emulated",
          owner: "claude",
          task: "Try the widget on Android 17",
          want: { emulator: "17" },
          state: "active",
          phone: "emulator-5640@workshop",
          emulator_name: "emulator-17",
          created_at: now - 3 * MINUTE,
          granted_at: now - 2 * MINUTE,
          jobs: createEmulatorJobs(now),
        }),
        loan({
          id: "demo-wait",
          owner: "claude",
          task: "Compare the camera preview",
          want: { phone: "pixel-7a" },
          state: "waiting",
          created_at: now - 4 * MINUTE,
        }),
      ],
    },
    keys: {
      access: [
        { id: "demo-host", name: "workshop", hash: hostHash, host: true, created_at: now - 90 * HOUR, used_at: now },
        { id: "demo-laptop", name: "laptop", hash: "1", created_at: now - 90 * HOUR, used_at: now - 2 * MINUTE },
        {
          id: "demo-cloud",
          name: "cloud-agent",
          hash: "2",
          outside: true,
          created_at: now - 50 * HOUR,
          used_at: now - 5 * HOUR,
        },
        { id: "demo-key", name: "nightly-sandbox", hash: "3", outside: true, key: true, created_at: now - 30 * HOUR },
      ],
      sign_ins: [{ code: "KXQT-7M2P", name: "studio", hash: "4", host: false, created_at: now - MINUTE }],
    },
  };
}

function createPhone(
  now: number,
  serial: string,
  name: string,
  model: string,
  android: string,
  sdk: number,
  gpu: string,
  battery: object,
): object {
  return {
    serial,
    name,
    machine: "workshop",
    link: "online",
    battery: { charging: true, ...battery },
    added_at: now - 90 * HOUR,
    seen_at: now,
    shot_at: now - 2 * MINUTE,
    facts: {
      model,
      android,
      sdk,
      gpu,
      abis: ["arm64-v8a"],
      features: DEMO_FEATURES,
      width: 1080,
      height: 2400,
      ram_mb: 7_600,
      build: "BP4A.251205.006",
      patch: "2025-12-05",
    },
  };
}

function createJob(now: number, n: number, title: string, work: DemoWork, started: number, ended: number): object {
  return {
    n,
    title,
    work,
    state: "done",
    exit_code: 0,
    timeout_ms: 30 * MINUTE,
    machine: "workshop",
    created_at: now - 12 * MINUTE,
    started_at: now - started,
    ended_at: now - ended,
  };
}

function createEmulatorJobs(now: number): object[] {
  return [
    createJob(now, 0, "Start the emulator", "Prepare", 3 * MINUTE, 2 * MINUTE),
    {
      ...createJob(now, 1, "Open the widget", { Shell: { script: "am start" } }, MINUTE, 0),
      state: "running",
      exit_code: null,
      ended_at: 0,
    },
  ];
}

function createJobs(now: number): object[] {
  const job = (n: number, title: string, work: DemoWork, started: number, ended: number): object =>
    createJob(now, n, title, work, started, ended);
  return [
    job(0, "Prepare the phone", "Prepare", 12 * MINUTE, 12 * MINUTE - 3_000),
    job(1, "Install maps-debug.apk", { Install: { file: "app.apk" } }, 11 * MINUTE, 11 * MINUTE - 9_000),
    {
      ...job(
        2,
        "Run the tests",
        { Test: { package: "com.example.maps.test", runner: "", options: [] } },
        10 * MINUTE,
        8 * MINUTE,
      ),
      tests: {
        passed: 11,
        failed: 1,
        skipped: 0,
        finished: true,
        failures: ["com.example.maps.MapScreenTest#pinchZooms: java.lang.AssertionError: expected 3 but was 2"],
      },
    },
    {
      ...job(3, "Run the soak test", { Shell: { script: "sleep 7200" } }, 7 * MINUTE, 0),
      state: "running",
      exit_code: null,
      ended_at: 0,
    },
  ];
}
