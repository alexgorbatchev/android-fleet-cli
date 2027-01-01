import { expect, test } from "bun:test";
import { createFleetApi } from "../createFleetApi";
import { RequestError } from "../RequestError";
import { factory_api } from "./fixtures";

test("asks for each change the way the server expects it", async () => {
  const asked: string[] = [];
  const api = factory_api(() => Response.json({ token: "t" }), asked);
  await api.loadFleet();
  await api.loadSteps("l/1");
  await api.addPhone("S1", "one");
  await api.renamePhone("S 1", "two");
  await api.pausePhone("S1", true);
  await api.takePicture("S1");
  await api.removePhone("S1");
  await api.takeOver("S1", { task: "Check the display", reference: "DEV-42" });
  await api.sendGestures("S1", [{ kind: "key", key: 4 }]);
  await api.watchPhone("S1", new AbortController().signal);
  await api.endLoan("l1");
  await api.answerLoan("l1", true);
  await api.answerSignIn("AB-CD", true, false);
  await api.removeAccess("a1");
  expect(await api.makeKey("ci")).toBe("t");
  expect(asked).toEqual([
    "GET /api/fleet",
    "GET /api/loans/l%2F1",
    'POST /api/phones {"serial":"S1","name":"one"}',
    'PATCH /api/phones/S%201 {"name":"two"}',
    'PATCH /api/phones/S1 {"paused":true}',
    "POST /api/phones/S1/screen",
    "DELETE /api/phones/S1",
    'POST /api/phones/S1/take-over {"task":"Check the display","reference":"DEV-42"}',
    'POST /api/phones/S1/gestures {"gestures":[{"kind":"key","key":4}]}',
    "GET /api/phones/S1/video",
    "DELETE /api/loans/l1",
    'POST /api/loans/l1/answer {"approve":true}',
    'POST /api/sign-ins/AB-CD {"approve":true,"outside":false}',
    "DELETE /api/access/a1",
    'POST /api/keys {"name":"ci"}',
  ]);
  expect(api.stepPictureUrl("l1", 2)).toBe("/api/loans/l1/jobs/2/png");
});

test("joins what a job printed", async () => {
  const api = factory_api(() => new Response("text", { headers: { "x-start": "10" } }));
  expect(await api.loadOutput("l1", 0)).toEqual({ text: "text\ntext", isCut: true });
});

test("words every failure for the reader", async () => {
  const refused = factory_api(() =>
    Response.json({ code: "x", message: "Another phone has that name." }, { status: 409 }),
  );
  expect(refused.loadFleet()).rejects.toEqual(new RequestError("Another phone has that name."));
  const broken = factory_api(() => new Response("<html>", { status: 502 }));
  expect(broken.loadFleet()).rejects.toEqual(new RequestError("The server answered with an error (502)."));
  const offline = createFleetApi(() => Promise.reject(new TypeError("fetch failed")));
  expect(offline.loadFleet()).rejects.toEqual(new RequestError("The server is not responding."));
});

test("needs a picture to watch", () => {
  const api = factory_api(() => new Response(null));
  expect(api.watchPhone("S1", new AbortController().signal)).rejects.toEqual(
    new RequestError("The server sent no picture."),
  );
});

test("says when the sign-in expired", async () => {
  const redirect = new Response();
  Object.defineProperty(redirect, "type", { value: "opaqueredirect" });
  const api = factory_api(() => redirect);
  expect(api.loadFleet()).rejects.toEqual(new RequestError("You were signed out. Reload the page to sign in."));
});

test("hides failures that were not written for a reader", () => {
  expect(RequestError.messageOf(new Error("x is undefined"))).toStartWith("Something went wrong.");
});
