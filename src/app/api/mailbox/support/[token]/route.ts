import { NextResponse } from "next/server";
import { getPublicSupportTicket } from "@/lib/support-tickets";

interface RouteContext {
  params: Promise<{ token: string }>;
}

const noStoreHeaders = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { token } = await params;
  try {
    const ticket = await getPublicSupportTicket(token);
    if (!ticket) {
      return NextResponse.json(
        { error: "ticket_not_found" },
        { status: 404, headers: noStoreHeaders },
      );
    }

    return NextResponse.json(
      {
        ticket: {
          reference: ticket.id.slice(-8).toUpperCase(),
          status: ticket.status,
          message: ticket.message,
          createdAt: ticket.createdAt,
          replies: ticket.replies,
        },
      },
      { headers: noStoreHeaders },
    );
  } catch (error) {
    console.error("[api/mailbox/support:get]", error);
    return NextResponse.json(
      { error: "internal_error" },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
