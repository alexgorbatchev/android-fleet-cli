import { expect, test } from "bun:test";
import { holderOf } from "../holderOf";
import type { ILoan } from "../../types";

const loan: ILoan = {
  id: "loan-42",
  owner: "Approved laptop (codex)",
  task: "Test the map",
  reference: "MAP-42",
  status: "Using the phone",
  tone: "busy",
  state: "active",
  phone: "pixel-7a",
  wants: "",
  reason: "",
  ask: null,
  created_at: 0,
  granted_at: 1,
  ended_at: 0,
  due_at: 2,
  place: 0,
  doing: "",
  taken: false,
};

test("a new borrower has an identity, task and work reference", () => {
  expect(holderOf(loan)).toEqual({ name: "Approved laptop (codex)", task: "Test the map", reference: "MAP-42" });
});

test("a takeover shows the new holder's work while the loan keeps its original borrower", () => {
  expect(
    holderOf({
      ...loan,
      taken: true,
      taken_by: "Riley",
      taken_task: "Check the camera",
      taken_reference: "CAM-20",
    }),
  ).toEqual({ name: "Riley", task: "Check the camera", reference: "CAM-20" });
});

test("a legacy takeover does not inherit someone else's reason or reference", () => {
  expect(holderOf({ ...loan, taken: true, taken_by: "Owner" })).toEqual({
    name: "Owner",
    task: "",
    reference: "",
  });
  expect(holderOf({ ...loan, task: "", reference: undefined })).toEqual({
    name: "Approved laptop (codex)",
    task: "",
    reference: "",
  });
});
