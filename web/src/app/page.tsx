import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import { SiteHeader } from "@/components/site-header";
import { TargetPromptBanner } from "@/features/feedback/components/target-prompt-banner";
import { gradesByJob, targetChangePrompts } from "@/features/feedback/feedback";
import { profileOf, profilesFor } from "@/features/jobs/company-profiles";
import { companyLine } from "@/features/jobs/components/company-card";
import { requireMember } from "@/features/members/session";
import { setupFacts } from "@/features/onboarding/onboarding";
import { setupComplete } from "@/features/onboarding/steps";
import { FeedCard } from "@/features/scoring/components/feed-card";
import { FeedFilters } from "@/features/scoring/components/feed-filters";
import { RescoreBanner } from "@/features/scoring/components/rescore-banner";
import { feedForUser } from "@/features/scoring/feed";
import { applyFeedView, parseFeedView } from "@/features/scoring/feed-view";
import { rescoreStatus } from "@/features/scoring/rescore";
import { summariesFor } from "@/features/scoring/summaries";
import { sourceLabel } from "@/features/sources/catalogue";
import { listTargets, targetLabel } from "@/features/targets/targets";

async function Feed({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const { userId, name, member } = await requireMember();
  // Until the daily run has something to search for, the feed can only ever be empty.
  if (!setupComplete(await setupFacts(userId, member))) redirect("/welcome");
  const [items, rescore, targets, params, grades, prompts] = await Promise.all([
    feedForUser(userId, member.targetFitWeight),
    rescoreStatus(userId),
    listTargets(userId),
    searchParams,
    gradesByJob(userId),
    targetChangePrompts(userId),
  ]);
  const targetName = new Map(targets.map((t) => [t.id, targetLabel(t)]));
  const openPrompts = prompts.filter((p) => {
    const target = targets.find((t) => t.id === p.targetId);
    return target && !(p.reason === "pay" ? target.payIsFirm : target.locationIsFirm);
  });
  const view = parseFeedView(params);
  const shown = applyFeedView(items, view);
  const [summaries, companies] = await Promise.all([
    summariesFor(
      userId,
      shown.map((i) => i.job.id),
    ),
    profilesFor(shown.map((i) => i.job.company)),
  ]);
  const sources = [...new Set(items.flatMap((i) => i.job.postings.map((p) => p.source)))].map(
    (id) => ({ value: id, label: sourceLabel(id) }),
  );

  return (
    <>
      <SiteHeader name={name} isAdmin={member.role === "admin"} />
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-10">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Your matches</h1>
          <p className="text-muted-foreground">
            New jobs are found every morning and scored twice: how well each suits what you want
            (target fit) and how well your profile suits it (profile fit).
          </p>
        </div>
        <RescoreBanner status={rescore} />
        {openPrompts.map((p) => (
          <TargetPromptBanner
            key={`${p.targetId}-${p.reason}`}
            reason={p.reason}
            count={p.count}
            targetName={targetName.get(p.targetId) ?? "a job target"}
          />
        ))}
        {items.length === 0 ? (
          <p className="rounded-lg border p-6 text-muted-foreground">
            No matches yet. Build your{" "}
            <Link href="/profile" className="underline">
              master profile
            </Link>{" "}
            and approve search titles on your{" "}
            <Link href="/targets" className="underline">
              job targets
            </Link>
            ; matches appear after the next daily run.
          </p>
        ) : (
          <>
            <FeedFilters
              view={view}
              targets={targets.map((t) => ({ value: t.id, label: targetLabel(t) }))}
              sources={sources}
              shown={shown.length}
              total={items.length}
            />
            {shown.length === 0 && (
              <p className="rounded-lg border p-6 text-muted-foreground">
                No jobs match these filters.
              </p>
            )}
            {shown.map((item) => (
              <FeedCard
                key={item.job.id}
                item={item}
                summary={summaries.get(item.job.id)}
                companyLine={companyLine(profileOf(companies, item.job.company))}
                grade={(() => {
                  const g = grades.get(item.job.id);
                  return g && (g.kind === "up" || g.kind === "down")
                    ? { kind: g.kind, reason: g.reason }
                    : null;
                })()}
              />
            ))}
          </>
        )}
      </main>
    </>
  );
}

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Feed searchParams={searchParams} />
    </Suspense>
  );
}
