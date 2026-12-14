import type { Grade } from "@prisma/client";

export interface RecommendationSource {
  id: string;
  categoryId: string;
  grade: Grade | null;
  keywords: string[];
}

export interface RecommendationCandidate extends RecommendationSource {
  downloadCount: number;
  createdAt: Date;
}

export function rankRecommendedDocuments<T extends RecommendationCandidate>(
  current: RecommendationSource,
  candidates: T[],
  preferredCategoryIds: string[] = [],
  take = 4,
) {
  const preferredCategories = new Set(preferredCategoryIds);

  return candidates
    .map((document) => {
      const sameCategory = document.categoryId === current.categoryId;
      const sameGrade = !!current.grade && document.grade === current.grade;
      const sharedKeywords = document.keywords.filter((keyword) =>
        current.keywords.some(
          (sourceKeyword) =>
            sourceKeyword.toLowerCase() === keyword.toLowerCase(),
        ),
      ).length;
      const preferredCategory =
        !sameCategory && preferredCategories.has(document.categoryId);
      const score =
        (sameCategory ? 8 : 0) +
        (sameGrade ? 5 : 0) +
        sharedKeywords * 3 +
        (preferredCategory ? 4 : 0) +
        Math.min(document.downloadCount, 50) / 50;
      const reason = sameCategory
        ? "Cùng chuyên mục"
        : sameGrade
          ? "Cùng khối lớp"
          : sharedKeywords
            ? "Chung từ khóa"
            : preferredCategory
              ? "Phù hợp lịch sử tải của bạn"
              : "Được cộng đồng quan tâm";
      return { document, score, reason };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.document.downloadCount - a.document.downloadCount ||
        b.document.createdAt.getTime() - a.document.createdAt.getTime(),
    )
    .slice(0, take);
}
