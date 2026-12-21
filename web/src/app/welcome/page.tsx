import Link from "next/link";
import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import { RefreshWhile } from "@/components/refresh-while";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { requireMember } from "@/features/members/session";
import { StepList } from "@/features/onboarding/components/step-list";
import { setupFacts } from "@/features/onboarding/onboarding";
import { onboardingSteps, setupComplete } from "@/features/onboarding/steps";

const howItWorks = [
  {
    title: "Jobs are found every morning",
    body: "The daily run searches Canadian job boards and the companies you watch for the titles on your job targets.",
  },
  {
    title: "Each match gets two scores",
    body: "Target fit says how well a job suits what you want. Profile fit says how well your profile suits the job. Each comes with a reason.",
  },
  {
    title: "Drafts use only your profile",
    body: "Tailored resumes and cover letters are built from your master profile and never add facts. Nothing reaches an employer until you approve it.",
  },
];

async function Welcome() {
  const { userId, name, member } = await requireMember();
  const facts = await setupFacts(userId, member);
  const steps = onboardingSteps(facts);
  const ready = setupComplete(facts);
  const firstName = name.split(" ")[0] || name;
  const waiting =
    facts.uploadState === "parsing" ||
    facts.targets.some((t) => t.searchTitleState === "proposing");

  return (
    <>
      <SiteHeader name={name} isAdmin={member.role === "admin"} />
      <RefreshWhile active={waiting} />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Welcome, {firstName}</h1>
          <p className="text-muted-foreground">
            {ready
              ? "You're set up. Matches appear after the next daily run."
              : "Two things are needed before the daily search can find jobs for you: your profile and a job target with approved search titles."}
          </p>
        </div>
        <StepList steps={steps} />
        {ready && (
          <Button asChild className="self-start">
            <Link href="/">See your matches</Link>
          </Button>
        )}
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">How it works</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {howItWorks.map((item) => (
              <div key={item.title} className="flex flex-col gap-1 rounded-lg bg-muted/50 p-4">
                <h3 className="text-sm font-medium">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

export default function WelcomePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Welcome />
    </Suspense>
  );
}
