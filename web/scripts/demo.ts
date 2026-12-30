import { startDemo } from "./startDemo";

const demo = await startDemo("../bin/android-fleet", Number(process.env.PORT ?? 7800));
console.log(`The page with a made-up fleet: ${demo.url}`);
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => void demo.stop().then(() => process.exit(0)));
}
