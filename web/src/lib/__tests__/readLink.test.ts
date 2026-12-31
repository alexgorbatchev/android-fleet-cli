import { expect, test } from "bun:test";
import { readLink } from "../readLink";

test("takes the sign-in code out of the address", () => {
  expect(readLink("https://fleet.example.com/?code=BCDF-9GHJ")).toEqual({
    code: "BCDF-9GHJ",
    address: "https://fleet.example.com/",
  });
  expect(readLink("https://fleet.example.com/?code=BCDF-9GHJ&a=b#c").address).toBe("https://fleet.example.com/?a=b#c");
});

test("leaves an address without a code as it is", () => {
  expect(readLink("https://fleet.example.com/?a=b")).toEqual({
    code: undefined,
    address: "https://fleet.example.com/?a=b",
  });
});
