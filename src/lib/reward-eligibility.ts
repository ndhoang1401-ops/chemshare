import type { DocumentStatus, Role } from "@prisma/client";

export function isCommunityEligibleDownload(input: {
  documentStatus: DocumentStatus;
  uploaderId: string;
  userId: string;
  userRole: Role;
}): boolean {
  return (
    input.documentStatus === "APPROVED" &&
    input.userRole === "USER" &&
    input.userId !== input.uploaderId
  );
}
