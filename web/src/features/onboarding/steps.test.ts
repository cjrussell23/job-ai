import { describe, expect, test } from "vitest";
import { onboardingSteps, type SetupFacts, setupComplete } from "./steps";

const facts = (overrides: Partial<SetupFacts> = {}): SetupFacts => ({
  profileItemCount: 0,
  uploadState: null,
  contactSaved: false,
  targets: [],
  discordLinked: false,
  ...overrides,
});

const step = (f: SetupFacts, id: string) => onboardingSteps(f).find((s) => s.id === id);

const approved = { active: true, searchTitleCount: 2, searchTitleState: "none" } as const;

describe("onboarding steps", () => {
  test("a new member has nothing done", () => {
    expect(onboardingSteps(facts()).every((s) => !s.done)).toBe(true);
    expect(setupComplete(facts())).toBe(false);
  });

  test("setup is complete with profile items and an active target with approved titles", () => {
    expect(setupComplete(facts({ profileItemCount: 3, targets: [approved] }))).toBe(true);
  });

  test("optional steps never hold up setup", () => {
    const f = facts({ profileItemCount: 3, targets: [approved] });
    expect(step(f, "contact")?.done).toBe(false);
    expect(step(f, "discord")?.done).toBe(false);
    expect(setupComplete(f)).toBe(true);
  });

  test("a paused target does not count, even with approved titles", () => {
    const f = facts({ profileItemCount: 3, targets: [{ ...approved, active: false }] });
    expect(setupComplete(f)).toBe(false);
  });

  test("proposed titles ask the member to approve them", () => {
    const f = facts({
      targets: [{ active: true, searchTitleCount: 0, searchTitleState: "proposed" }],
    });
    expect(step(f, "target")).toMatchObject({ done: false, action: "Approve search titles" });
  });

  test("a resume being read is not yet done", () => {
    expect(step(facts({ uploadState: "parsing" }), "resume")).toMatchObject({
      done: false,
      action: "View progress",
    });
  });

  test("profile items added by hand complete the profile step without an upload", () => {
    expect(step(facts({ profileItemCount: 1 }), "resume")?.done).toBe(true);
  });
});
