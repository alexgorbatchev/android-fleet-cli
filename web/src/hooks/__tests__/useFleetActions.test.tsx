import { expect, test } from "bun:test";
import { renderToString } from "react-dom/server";
import { createFleetApi } from "../../lib/createFleetApi";
import { FleetContext } from "../../lib/FleetContext";
import { useFleetActions } from "../useFleetActions";

test("needs the page around it", () => {
  function Probe(): string {
    return typeof useFleetActions();
  }
  expect(() => renderToString(<Probe />)).toThrow("needs a FleetContext");
});

test("hands out what the page provides", () => {
  const api = createFleetApi(async () => new Response());
  function Probe(): string {
    return String(useFleetActions().api === api);
  }
  const page = (
    <FleetContext value={{ api, change: async () => {}, attempt: () => {} }}>
      <Probe />
    </FleetContext>
  );
  expect(renderToString(page)).toBe("true");
});
