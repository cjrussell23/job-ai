import type { Member } from "@/features/members/members";
import { getContact } from "@/features/profile/contact";
import { latestUpload, listItems } from "@/features/profile/profile";
import { listTargets } from "@/features/targets/targets";
import type { SetupFacts } from "./steps";

export async function setupFacts(
  userId: string,
  member: Pick<Member, "discordUserId">,
): Promise<SetupFacts> {
  const [items, upload, contact, targets] = await Promise.all([
    listItems(userId),
    latestUpload(userId),
    getContact(userId),
    listTargets(userId),
  ]);
  return {
    profileItemCount: items.length,
    uploadState: upload?.state ?? null,
    contactSaved: contact !== undefined,
    targets: targets.map((t) => ({
      active: t.active,
      searchTitleCount: t.searchTitles.length,
      searchTitleState: t.searchTitleState,
    })),
    discordLinked: Boolean(member.discordUserId),
  };
}
