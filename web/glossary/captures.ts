import type { Page } from "playwright";
import type { IFleet } from "../src/types";
import type { IGlossaryConfig, IPlaywrightPage } from "./types";

// How to photograph each entry of entries.ts. `bun refresh.ts --help` lists the commands.
const PORT = 7898;
const url = `http://127.0.0.1:${PORT}`;
const MINUTE = 60_000;
/** For parts as wide as the window, whose text would be too small in a wide one. */
const NARROW = { width: 640, height: 720 };

type Change = (fleet: IFleet) => IFleet;
type ButtonName = RegExp | string;
type Clickable = "button" | "menuitem" | "tab";
/** The page with everything Playwright offers; the glossary's own type names only a part. */
type WholePage = IPlaywrightPage & Page;

function isWholePage(page: IPlaywrightPage): page is WholePage {
  return "clock" in page && "getByRole" in page;
}

function wholePage(page: IPlaywrightPage): Page {
  if (!isWholePage(page)) throw new Error("The glossary needs Playwright's own page");
  return page;
}

function click(role: Clickable, ...names: ButtonName[]) {
  return async (page: IPlaywrightPage): Promise<void> => {
    for (const name of names) await wholePage(page).getByRole(role, { name, exact: true }).click();
  };
}

function choose(item: string) {
  return async (page: IPlaywrightPage): Promise<void> => {
    await click("button", "Actions for pixel-7a")(page);
    await click("menuitem", item)(page);
  };
}

async function openLoan(page: IPlaywrightPage): Promise<void> {
  await click("tab", "Loans")(page);
  await click("button", /^Test the new map screen/)(page);
  await wholePage(page).getByRole("region", { name: "Steps" }).getByText("Run the soak test").waitFor();
}

async function openOutput(page: IPlaywrightPage): Promise<void> {
  await openLoan(page);
  await click("button", /output of step 2/)(page);
  await wholePage(page).getByLabel("Output", { exact: true }).waitFor();
}

/** Shows the made-up fleet with a change, and waits until the page asked for it. */
function withFleet(change: Change, text: string) {
  return async (page: IPlaywrightPage): Promise<void> => {
    const whole = wholePage(page);
    await whole.route("**/api/fleet", async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, json: change(await response.json()) });
    });
    await whole.getByText(text).first().waitFor();
  };
}

async function watch(page: IPlaywrightPage): Promise<void> {
  await click("button", "Watch pixel-7a live")(page);
  await wholePage(page).getByTestId("LiveScreen").getByRole("status").waitFor({ state: "detached" });
}

/** The same with a video that stands still, for a picture. */
async function watchStill(page: IPlaywrightPage): Promise<void> {
  // Keep the clip's first frame, regardless of when the browser takes its screenshot.
  await wholePage(page).evaluate(() => {
    const drawn = new WeakSet<HTMLCanvasElement>();
    CanvasRenderingContext2D.prototype.drawImage = new Proxy(CanvasRenderingContext2D.prototype.drawImage, {
      apply(draw, context: CanvasRenderingContext2D, args) {
        if (drawn.has(context.canvas)) return;
        drawn.add(context.canvas);
        Reflect.apply(draw, context, args);
      },
    });
  });
  await watch(page);
}

async function useIt(page: IPlaywrightPage): Promise<void> {
  // Only this page believes that the owner has the phone.
  const response = await fetch(`${url}/api/fleet`, { headers: { "x-android-fleet": "1" } });
  const fleet: IFleet = await response.json();
  const loan = fleet.loans.find(({ id }) => id === "demo-run");
  if (!loan) throw new Error("The made-up fleet has no Pixel 7a loan");
  loan.taken = true;
  loan.taken_by = "Riley";
  loan.taken_task = "Reproduce a map rendering bug";
  loan.taken_reference = "MAP-76";
  const phone = fleet.phones.find(({ loan: id }) => id === loan.id);
  if (phone) phone.status = "Used by the owner";
  await wholePage(page).route("**/api/fleet", (route) => route.fulfill({ json: fleet }));
  await watchStill(page);
  await wholePage(page).getByRole("button", { name: "Finish" }).waitFor();
}

async function loseServer(page: IPlaywrightPage): Promise<void> {
  const whole = wholePage(page);
  await whole.route("**/api/fleet", (route) => route.abort());
  await whole.getByText("The server is not responding.").first().waitFor();
}

const config: IGlossaryConfig = {
  url,
  // `just glossary` builds the program first.
  serve: ["env", `PORT=${PORT}`, "bun", "scripts/demo.ts"],
  root: new URL("..", import.meta.url),
  scale: 2,

  // Stops the clock shortly after the made-up fleet began, so that "4m ago" stays true.
  async setup(page) {
    const response = await fetch(`${url}/api/fleet`, { headers: { "x-android-fleet": "1" } });
    const fleet: IFleet = await response.json();
    const waiting = fleet.loans.find(({ id }) => id === "demo-wait");
    if (!waiting) throw new Error("The made-up fleet has no waiting loan");
    await wholePage(page).clock.setFixedTime(waiting.created_at + 4 * MINUTE + 5_000);
  },

  shared: ["src/styles.css"],

  screens: {
    Phones: { path: "/", parts: ["G01", "G02", "R01", "R02", "P01", "P04", "P06"] },
    Loans: { path: "/", prepare: click("tab", "Loans"), parts: ["G01", "G02", "R01", "R02", "L01"] },
    "Live view": { path: "/", prepare: watchStill, parts: ["P11", "P12"] },
    "One loan": { path: "/", prepare: openLoan, parts: ["L02", "L03", "L04", "L06"] },
    Access: { path: "/", prepare: click("tab", "Access"), parts: ["G01", "G02", "R01", "R02", "A01", "A02"] },
  },

  captures: {
    G01: {
      source: "src/components/FleetApp.tsx#<header",
      target: "h1 >> xpath=ancestor::header[1]",
      spotlight: true,
      viewport: NARROW,
    },
    G02: { source: "src/components/FleetNav.tsx", target: "role=tablist", spotlight: true },
    G03: {
      source: "src/components/FleetApp.tsx#<ThemeMenu",
      target: 'role=button[name="Color theme"]',
      spotlight: true,
      viewport: NARROW,
    },
    G04: {
      source: "src/components/FleetApp.tsx#describeError=",
      target: "role=alert",
      spotlight: true,
      viewport: NARROW,
      prepare: loseServer,
    },
    G05: {
      source: "src/components/FleetNav.tsx",
      target: "role=tablist",
      spotlight: true,
      viewport: { width: 400, height: 760 },
    },

    R01: {
      source: "src/components/SignInRequest.tsx",
      target: "data-testid=SignInRequest",
      spotlight: true,
      viewport: NARROW,
      prepare: click("button", "studio wants to borrow phones"),
    },
    R02: {
      source: "src/components/TimeRequest.tsx",
      target: "data-testid=TimeRequest",
      spotlight: true,
      viewport: NARROW,
      prepare: click("button", "codex wants to keep pixel-7a for 2h"),
    },
    R03: {
      source: "src/components/Requests.tsx#{isLinkStale && (",
      path: "/?code=OLD1-LINK",
      target: "text=This sign-in link no longer works >> xpath=..",
      spotlight: true,
      viewport: NARROW,
    },
    R04: {
      source: "src/components/RequestCard.tsx",
      target: "data-testid=SignInRequest",
      spotlight: true,
      viewport: NARROW,
    },

    P01: { source: "src/components/PhoneCard.tsx", target: 'role=region[name="pixel-7a"]', spotlight: true },
    P02: {
      source: ["src/components/PhonePicture.tsx", "src/components/PhoneCard.tsx#<PlayIcon"],
      target: 'role=button[name="Watch pixel-9 live"]',
      spotlight: true,
    },
    P03: {
      source: ["src/components/ToneLabel.tsx", "src/components/PhoneCard.tsx#function iconOf"],
      target: 'role=region[name="pixel-8"] >> data-testid=ToneLabel',
      spotlight: true,
    },
    P04: { source: "src/components/LoanLink.tsx", target: "data-testid=LoanLink >> nth=0", spotlight: true },
    P05: {
      source: "src/components/PhoneMenu.tsx",
      target: "role=menu",
      spotlight: true,
      prepare: click("button", "Actions for pixel-7a"),
    },
    P06: {
      source: "src/components/NewPhoneItem.tsx",
      target: "data-testid=NewPhoneItem",
      spotlight: true,
      viewport: NARROW,
    },
    P07: {
      source: "src/components/ConnectGuide.tsx",
      target: "role=dialog",
      prepare: click("button", "Connect a phone"),
    },
    P08: { source: "src/components/PhoneDetails.tsx", target: "role=dialog", prepare: choose("Details") },
    P09: { source: "src/components/PhoneNameDialog.tsx", target: "role=dialog", prepare: choose("Rename") },
    P10: {
      source: "src/components/PhonesPanel.tsx#<EmptyState",
      target: "data-testid=PhonesPanel",
      spotlight: true,
      viewport: NARROW,
      prepare: withFleet(
        (fleet) => ({ ...fleet, phones: [], new_phones: [], loans: [], sign_ins: [] }),
        "No phones yet",
      ),
    },
    P11: {
      source: ["src/components/LivePhone.tsx", "src/components/LiveScreen.tsx"],
      target: "role=dialog",
      prepare: watchStill,
    },
    P12: {
      source: "src/components/LiveHandover.tsx#if (!loan?.taken)",
      target: 'role=button[name="Take over"]',
      spotlight: true,
      prepare: watchStill,
    },
    P13: {
      source: 'src/components/LiveControls.tsx#aria-label="Phone controls"',
      target: 'role=group[name="Phone controls"]',
      spotlight: true,
      viewport: { width: 390, height: 650 },
      prepare: useIt,
    },

    P14: {
      source: "src/components/LiveScreen.tsx#const wakeHint",
      target: "role=dialog",
      prepare: async (page) => {
        const whole = wholePage(page);
        await whole.route("**/api/phones/*/video", async () => undefined);
        await click("button", "Watch pixel-7a live")(page);
        await whole.getByText("Waiting for the phone’s screen").waitFor();
      },
    },

    P15: {
      source: "src/components/LiveControls.tsx#<form id={formId}",
      target: "data-testid=LiveControls >> form",
      spotlight: true,
      prepare: async (page) => {
        await useIt(page);
        await click("button", "Type")(page);
        await wholePage(page).mouse.move(0, 0);
      },
    },
    P16: {
      source: "src/components/LiveHandover.tsx#open={isFinishing}",
      target: 'role=alertdialog[name="Finish using pixel-7a?"]',
      prepare: async (page) => {
        await useIt(page);
        await click("button", "Finish")(page);
      },
    },

    P17: {
      source: "src/components/LivePhone.tsx#{failure &&",
      target: "role=dialog >> role=alert",
      spotlight: true,
      viewport: NARROW,
      prepare: async (page) => {
        await wholePage(page).route("**/api/phones/*/gestures", (route) => route.abort());
        await useIt(page);
        await click("button", "Back")(page);
      },
    },
    P18: {
      source: "src/components/PhonesPanel.tsx#function FleetCounts",
      target: 'role=list[name="Phones by state"]',
      spotlight: true,
    },
    P19: {
      source: "src/components/TakeOverDialog.tsx",
      target: 'role=dialog[name="Take over pixel-7a?"]',
      prepare: async (page) => {
        await watchStill(page);
        await click("button", "Take over")(page);
      },
    },
    P20: {
      source: 'src/components/LivePhone.tsx#data-testid="LiveView--loan"',
      target: "data-testid=LiveView--loan",
      spotlight: true,
      viewport: { width: 1280, height: 900 },
      prepare: async (page) => {
        await useIt(page);
        await click("button", "Loan details for pixel-7a")(page);
      },
    },

    L01: {
      source: "src/components/LoanItem.tsx",
      target: "data-testid=LoanItem >> nth=0",
      spotlight: true,
      viewport: NARROW,
      prepare: click("tab", "Loans"),
    },
    L02: { source: "src/components/LoanSheet.tsx", target: "role=dialog", prepare: openLoan },
    L03: {
      source: "src/components/LoanSheet.tsx#const facts = [",
      target: '[aria-label="About this loan"]',
      spotlight: true,
      prepare: openLoan,
    },
    L04: {
      source: "src/components/StepItem.tsx",
      target: "data-testid=StepItem >> nth=1",
      spotlight: true,
      prepare: openLoan,
    },
    L05: {
      source: "src/components/StepOutput.tsx",
      target: "data-testid=StepOutput",
      spotlight: true,
      prepare: openOutput,
    },
    L06: {
      source: "src/components/LoanSheet.tsx#<ConfirmationDialog",
      target: "role=dialog >> role=button[name='End loan']",
      spotlight: true,
      prepare: openLoan,
    },

    A01: {
      source: ["src/components/AccessPanel.tsx#{hosts.map(", "src/components/AccessItem.tsx"],
      target: 'role=region[name="Machines with phones"] >> data-testid=AccessItem',
      spotlight: true,
      viewport: NARROW,
      prepare: click("tab", "Access"),
    },
    A02: {
      source: ["src/components/AccessPanel.tsx#{borrowers.map(", "src/components/AccessPanel.tsx#function describe({"],
      target: 'role=region[name="Borrowers"] >> data-testid=AccessItem >> nth=0',
      spotlight: true,
      viewport: NARROW,
      prepare: click("tab", "Access"),
    },
    A03: {
      source: "src/components/KeyDialog.tsx",
      target: "role=dialog",
      prepare: async (page) => {
        await click("tab", "Access")(page);
        await click("button", "Make an access key")(page);
      },
    },
  },
};

export default config;
