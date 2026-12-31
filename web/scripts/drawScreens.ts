import { chromium } from "playwright";

const SCREENS = {
  DEMO7A: `<main style="background:#dfe8d8"><i style="position:absolute;inset:0;background:
      linear-gradient(32deg,transparent 47%,#fff 47% 51%,transparent 51%),
      linear-gradient(-58deg,transparent 60%,#fff 60% 63%,transparent 63%),
      radial-gradient(circle at 20% 80%,#9cc7e8 0 26%,transparent 26%)"></i>
      <b style="position:absolute;top:44%;left:48%;width:34px;height:34px;border-radius:50% 50% 50% 0;rotate:-45deg;background:#d6336c"></b>
      <p style="position:absolute;top:44px;left:16px;right:16px;background:#fff;border-radius:24px;padding:12px 18px;color:#444">Search maps</p></main>`,
  DEMO9: `<main style="background:linear-gradient(160deg,#27305a,#8f4b7a 60%,#e39a6b);color:#fff;text-align:center">
      <p style="padding-top:120px;font-size:64px;font-weight:300">10:42</p><p>Tuesday, 30 December</p></main>`,
  DEMO8: `<main style="background:#12231f;color:#d8efe6;text-align:center">
      <p style="padding-top:120px;font-size:64px;font-weight:300">10:39</p><p>Tuesday, 30 December</p></main>`,
  // The server keeps `emulator-5640@workshop` under this name.
  "emulator-5640_workshop": `<main style="background:linear-gradient(200deg,#0f766e,#164e63);color:#fff">
      <p style="padding:96px 24px 0;font-size:40px;font-weight:300">Tue 30</p>
      <p style="position:absolute;top:220px;left:20px;right:20px;background:#ffffff26;border-radius:24px;padding:18px">Rain until noon<br>7 °C</p></main>`,
  DEMO6: `<main style="background:#2b2b31;color:#c9c9d4;text-align:center">
      <p style="padding-top:120px;font-size:64px;font-weight:300">08:15</p><p>Monday, 29 December</p></main>`,
};

/** Pictures for the made-up phones, by the name of the file the server keeps each in. */
export async function drawScreens(): Promise<Map<string, Buffer>> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 270, height: 600 } });
    const pictures = new Map<string, Buffer>();
    for (const [serial, screen] of Object.entries(SCREENS)) {
      await page.setContent(
        `<style>body{margin:0;font:16px sans-serif}main{position:relative;height:600px;overflow:hidden}p{margin:0}</style>${screen}`,
      );
      pictures.set(`screens/${serial}.png`, await page.screenshot());
    }
    return pictures;
  } finally {
    await browser.close();
  }
}
