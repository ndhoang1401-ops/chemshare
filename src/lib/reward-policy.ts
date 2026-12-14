/** Reward rules: one-time points for approved, quality-positive contributions. */
export const REWARD_RULES = {
  documentApproved: {
    points: 20,
    reason: "document_approved",
    label: "Tài liệu được duyệt",
  },
  documentPopular: {
    points: 10,
    reason: "document_popular",
    label: "Tài liệu được cộng đồng quan tâm",
  },
} as const;

export function getBadges(input: {
  approvedDocuments: number;
  points: number;
  popularDocuments: number;
}) {
  const badges = [];
  if (input.approvedDocuments >= 1) {
    badges.push({
      id: "first-share",
      name: "Người chia sẻ",
      description: "Tài liệu đầu tiên đã được duyệt",
      icon: "book",
    });
  }
  if (input.approvedDocuments >= 5) {
    badges.push({
      id: "curator",
      name: "Nhà sưu tầm tri thức",
      description: "Đã đóng góp ít nhất 5 tài liệu được duyệt",
      icon: "library",
    });
  }
  if (input.popularDocuments >= 1) {
    badges.push({
      id: "community-favorite",
      name: "Được cộng đồng yêu thích",
      description: "Có tài liệu đạt ít nhất 10 lượt tải từ thành viên khác",
      icon: "star",
    });
  }
  if (input.points >= 100) {
    badges.push({
      id: "rising-star",
      name: "Ngôi sao tri thức",
      description: "Đã tích lũy 100 điểm đóng góp",
      icon: "sparkles",
    });
  }
  return badges;
}
