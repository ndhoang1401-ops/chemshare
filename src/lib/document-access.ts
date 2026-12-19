import type { DocumentStatus, Role } from "@prisma/client";

export function canViewDocument(input: {
  status: DocumentStatus;
  isPublic?: boolean;
  uploaderId: string;
  userId?: string;
  userRole?: Role;
}): boolean {
  return (
    (input.status === "APPROVED" && input.isPublic !== false) ||
    input.userId === input.uploaderId ||
    input.userRole === "MODERATOR" ||
    input.userRole === "ADMIN"
  );
}
