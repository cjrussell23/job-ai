/**
 * What a member has set up so far, read from their own data. Onboarding stores nothing:
 * a step is done when the data it asks for exists, so a member who sets things up from
 * the regular pages never sees a stale checklist.
 */
export type SetupFacts = {
  profileItemCount: number;
  uploadState: "parsing" | "done" | "failed" | null;
  contactSaved: boolean;
  targets: {
    active: boolean;
    searchTitleCount: number;
    searchTitleState: "none" | "proposing" | "proposed" | "failed";
  }[];
  discordLinked: boolean;
};

export type StepId = "resume" | "contact" | "target" | "discord";

export type OnboardingStep = {
  id: StepId;
  title: string;
  detail: string;
  done: boolean;
  /** Required steps are what the daily run needs before it can find anything. */
  required: boolean;
  href: string;
  action: string;
};

function resumeStep(facts: SetupFacts): OnboardingStep {
  const base = { id: "resume", title: "Build your master profile", required: true } as const;
  if (facts.profileItemCount > 0) {
    return {
      ...base,
      done: true,
      detail: `${facts.profileItemCount} profile items. Check that each one was read correctly.`,
      href: "/profile",
      action: "Review profile",
    };
  }
  if (facts.uploadState === "parsing") {
    return {
      ...base,
      done: false,
      detail: "Your resume is being read. This takes under a minute.",
      href: "/profile",
      action: "View progress",
    };
  }
  return {
    ...base,
    done: false,
    detail:
      facts.uploadState === "failed"
        ? "The last upload could not be read. Try another file, or add items by hand."
        : "Upload your resume and it is split into items you can correct. Resumes and cover letters only ever use what is in your profile.",
    href: "/profile",
    action: "Upload a resume",
  };
}

function targetStep(facts: SetupFacts): OnboardingStep {
  const base = {
    id: "target",
    title: "Describe a job you want",
    required: true,
    href: "/targets",
  } as const;
  const active = facts.targets.filter((t) => t.active);
  if (active.some((t) => t.searchTitleCount > 0)) {
    return {
      ...base,
      done: true,
      detail: "The next daily run searches your approved titles.",
      action: "Edit job targets",
    };
  }
  if (active.some((t) => t.searchTitleState === "proposed")) {
    return {
      ...base,
      done: false,
      detail: "Search titles have been proposed. Approve the ones you want searched.",
      action: "Approve search titles",
    };
  }
  if (active.some((t) => t.searchTitleState === "proposing")) {
    return {
      ...base,
      done: false,
      detail: "Search titles are being proposed for your job target.",
      action: "View progress",
    };
  }
  return {
    ...base,
    done: false,
    detail:
      active.length > 0
        ? "Your job target has no approved search titles yet, so nothing is searched for it."
        : "Add a job target with the role, places and pay you want, then approve its search titles.",
    action: active.length > 0 ? "Approve search titles" : "Add a job target",
  };
}

export function onboardingSteps(facts: SetupFacts): OnboardingStep[] {
  return [
    resumeStep(facts),
    {
      id: "contact",
      title: "Add your contact details",
      detail: "Phone, location and links for the top of every resume and cover letter.",
      done: facts.contactSaved,
      required: false,
      href: "/profile",
      action: facts.contactSaved ? "Edit contact details" : "Add contact details",
    },
    targetStep(facts),
    {
      id: "discord",
      title: "Get new matches on Discord",
      detail: "A direct message when the daily run finds a strong match.",
      done: facts.discordLinked,
      required: false,
      href: "/account",
      action: facts.discordLinked ? "Change Discord" : "Link Discord",
    },
  ];
}

/** True once the daily run has what it needs to find and score jobs for this member. */
export function setupComplete(facts: SetupFacts): boolean {
  return onboardingSteps(facts).every((step) => step.done || !step.required);
}
