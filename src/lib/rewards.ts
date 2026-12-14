import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { REWARD_RULES } from "@/lib/reward-policy";

type RewardsClient = Pick<
  Prisma.TransactionClient,
  "rewardEvent" | "$queryRaw"
>;

export async function awardReward(
  input: {
    userId: string;
    points: number;
    reason: string;
    sourceId: string;
    description: string;
  },
  client: RewardsClient = prisma,
) {
  const result = await client.rewardEvent.createMany({
    data: input,
    skipDuplicates: true,
  });
  return result.count === 1;
}

export async function countUniqueCommunityDownloads(
  documentId: string,
  client: RewardsClient = prisma,
) {
  const rows = await client.$queryRaw<{ count: number }[]>`
    SELECT COUNT(*)::int AS count
    FROM (
      SELECT "user_id"
      FROM "downloads"
      WHERE "document_id" = ${documentId}
        AND "community_eligible" = TRUE
      GROUP BY "user_id"
      LIMIT 10
    ) AS "community_downloaders"
  `;
  return rows[0]?.count ?? 0;
}

export async function awardDocumentMilestones(
  input: {
    userId: string;
    documentId: string;
    title: string;
    uniqueCommunityDownloads: number;
  },
  client: RewardsClient = prisma,
) {
  await awardReward(
    {
      userId: input.userId,
      points: REWARD_RULES.documentApproved.points,
      reason: REWARD_RULES.documentApproved.reason,
      sourceId: input.documentId,
      description: `${REWARD_RULES.documentApproved.label}: ${input.title}`,
    },
    client,
  );

  if (input.uniqueCommunityDownloads >= 10) {
    await awardReward(
      {
        userId: input.userId,
        points: REWARD_RULES.documentPopular.points,
        reason: REWARD_RULES.documentPopular.reason,
        sourceId: input.documentId,
        description: `${REWARD_RULES.documentPopular.label}: ${input.title}`,
      },
      client,
    );
  }
}
