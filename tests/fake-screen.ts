/**
 * Stands in for scrcpy's phone-side program: sends the packets in `<phone>/video` to its first connection, and
 * again whenever it is told to start over, and writes what its second connection says to `<phone>/control`.
 * Usage: fake-screen.ts <port> <phone>
 */
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import type { Socket } from "bun";

const [port, phone] = process.argv.slice(2);
if (existsSync(`${phone}/no-encoder`)) {
  console.log("[server] ERROR: Could not create a video encoder");
  process.exit(1);
}
const START_OVER = 17;
const video = readFileSync(`${phone}/video`);
let screen: Socket | undefined;

Bun.listen({
  hostname: "127.0.0.1",
  port: Number(port),
  socket: {
    open(socket) {
      if (screen) return;
      screen = socket;
      socket.write(Buffer.concat([Buffer.from("\0h264"), video]));
    },
    data(_socket, bytes) {
      appendFileSync(`${phone}/control`, bytes);
      if (bytes[0] === START_OVER) screen?.write(video);
    },
    close: () => process.exit(0),
  },
});
