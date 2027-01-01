import { mkdir } from "node:fs/promises";
import { chromium, type Page } from "playwright";
import type { IFleet } from "../src/types";
import { startDemo } from "./startDemo";

type Scene = [name: string, open: (page: Page) => Promise<void>];

async function watch(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Watch pixel-7a live" }).click();
  await page.getByTestId("LiveScreen").getByRole("status").waitFor({ state: "detached" });
}

const SCENES: Scene[] = [
  ["phones", async () => undefined],
  ["theme", (page) => page.getByRole("button", { name: "Color theme" }).click()],
  ["phone-menu", (page) => page.getByRole("button", { name: "Actions for pixel-7a" }).click()],
  ["live", watch],
  [
    "take-over",
    async (page) => {
      await watch(page);
      await page.getByRole("button", { name: "Take over" }).click();
      await page.getByLabel("Reason", { exact: true }).fill("Reproduce a map rendering bug");
    },
  ],
  [
    "in-hand",
    async (page) => {
      // Only this page believes it, so that the other pictures stay as they are.
      await page.route("**/api/fleet", async (route) => {
        const response = await route.fetch();
        const fleet = (await response.json()) as IFleet;
        const loan = fleet.loans.find(({ id }) => id === "demo-run");
        if (!loan) throw new Error("The demo is missing its Pixel 7a loan");
        loan.taken = true;
        loan.taken_by = "Riley";
        loan.taken_task = "Reproduce a map rendering bug";
        loan.taken_reference = "MAP-76";
        loan.status = "Used by the owner";
        const phone = fleet.phones.find(({ loan: id }) => id === loan.id);
        if (phone) phone.status = loan.status;
        await route.fulfill({ response, json: fleet });
      });
      await watch(page);
      await page.getByRole("button", { name: "Finish" }).waitFor();
    },
  ],
  ["loans", (page) => page.getByRole("tab", { name: "Loans" }).click()],
  [
    "loan",
    async (page) => {
      await page.getByRole("tab", { name: "Loans" }).click();
      await page
        .getByTestId("LoansPanel")
        .getByRole("button", { name: /Test the new map screen/ })
        .click();
      await page.getByRole("button", { name: /output of step 2/ }).click();
      await page.getByLabel("Output", { exact: true }).waitFor();
    },
  ],
  ["access", (page) => page.getByRole("tab", { name: "Access" }).click()],
  [
    "details",
    async (page) => {
      await page.getByRole("button", { name: "Actions for pixel-7a" }).click();
      await page.getByRole("menuitem", { name: "Details" }).click();
    },
  ],
  ["connect", (page) => page.getByRole("button", { name: "Connect a phone" }).click()],
];
const LOOKS = [
  { name: "light", viewport: { width: 1280, height: 900 }, colorScheme: "light", isMobile: false },
  { name: "dark", viewport: { width: 1280, height: 900 }, colorScheme: "dark", isMobile: false },
  { name: "narrow", viewport: { width: 400, height: 860 }, colorScheme: "dark", isMobile: true },
] as const;

/** The pictures that the README shows. With a directory as argument, every picture is taken and put there. */
const README_PICTURES = ["phones-light", "phones-dark", "loan-light", "loan-dark", "live-light", "live-dark"];
const directory = process.argv[2] ?? "../docs/images";
const isWanted = (picture: string): boolean => process.argv[2] !== undefined || README_PICTURES.includes(picture);
await mkdir(directory, { recursive: true });
const demo = await startDemo("../bin/android-fleet", 7899);
const browser = await chromium.launch();
try {
  await Promise.all(
    LOOKS.map(async ({ name: look, ...options }) => {
      const context = await browser.newContext({ ...options, deviceScaleFactor: 2, reducedMotion: "reduce" });
      for (const [scene, open] of SCENES.filter(([scene]) => isWanted(`${scene}-${look}`))) {
        const page = await context.newPage();
        await page.goto(demo.url);
        await page.getByRole("region", { name: "pixel-7a" }).waitFor();
        await open(page);
        await page.waitForTimeout(400);
        await page.screenshot({
          path: `${directory}/${scene}-${look}.png`,
          fullPage: !options.isMobile && ["phones", "loans", "access"].includes(scene),
        });
        await page.close();
      }
    }),
  );
} finally {
  await browser.close();
  await demo.stop();
}
