import { expect, test } from "bun:test";
import { renderToString } from "react-dom/server";
import type { IVisibilitySource } from "../../types";
import { useLive } from "../useLive";

test("starts with nothing loaded", () => {
  const page: IVisibilitySource = { hidden: false, addEventListener: () => {}, removeEventListener: () => {} };
  function Probe(): string {
    const { data, isFetching } = useLive(async () => "loaded", page);
    return `${data} ${isFetching}`;
  }
  expect(renderToString(<Probe />)).toBe("undefined false");
});
