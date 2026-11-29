"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MailboxLogoutButton() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function logout() {
    setError(null);
    const response = await fetch("/api/mailbox/session", { method: "DELETE" });
    if (!response.ok) {
      setError("Không thể đăng xuất hộp thư. Vui lòng thử lại.");
      return;
    }
    router.replace("/mail/login");
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end">
      <Button variant="outline" size="sm" onClick={logout}>
        <LogOut className="size-3.5" />
        Đăng xuất
      </Button>
      {error && (
        <p role="alert" className="text-flame mt-1 text-xs">
          {error}
        </p>
      )}
    </div>
  );
}
