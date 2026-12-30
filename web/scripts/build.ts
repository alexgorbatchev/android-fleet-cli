import { rm } from "node:fs/promises";
import { basename } from "node:path";
import tailwind from "bun-plugin-tailwind";

await rm("dist", { recursive: true, force: true });
const result = await Bun.build({
  entrypoints: ["src/main.tsx"],
  outdir: "dist",
  target: "browser",
  minify: true,
  reactCompiler: true,
  plugins: [tailwind],
  // Browsers keep files under these names for good, so the names change with the content.
  naming: { entry: "app-[hash].[ext]", asset: "app-[hash].[ext]" },
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
});
if (!result.success) throw new AggregateError(result.logs, "The page build failed");

const names = result.outputs.map(({ path }) => basename(path));
let page = await Bun.file("index.html").text();
for (const extension of ["css", "js"]) {
  const name = names.find((candidate) => candidate.endsWith(`.${extension}`));
  if (!name) throw new Error(`The page build made no .${extension} file`);
  page = page.replace(`app.${extension}`, name);
}

const files = [
  ["index.html", "text/html; charset=utf-8", page],
  ["favicon.svg", "image/svg+xml", await Bun.file("favicon.svg").text()],
];
for (const name of names) {
  const kind = name.endsWith(".css") ? "text/css; charset=utf-8" : "text/javascript; charset=utf-8";
  files.push([name, kind, await Bun.file(`dist/${name}`).text()]);
}
await Bun.write("dist/index.html", page);

// The program carries the page inside it, packed.
const assets = files.map(([name = "", kind = "", text = ""]) => {
  const data = Buffer.from(Bun.gzipSync(text, { level: 9 })).toString("base64");
  return `    Asset { name: "${name}", kind: "${kind}", data: "${data}" },`;
});
const source = [
  "/// Generated from web/ by `just web build`.",
  "namespace fleet",
  "",
  `pub const ASSETS: [Asset; ${assets.length}] = [`,
  ...assets,
  "]",
  "",
].join("\n");
await Bun.write("../src/hub/assets.blood", source);
console.log(`Packed ${names.join(", ")}: ${Math.round(source.length / 1024)} KB`);
