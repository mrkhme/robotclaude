import { test, expect } from "vitest";
import { status } from "../../src/status";
test("versie zichtbaar", () =>
  expect(status("1")).toBe("RobotClaude 1 geladen"));
