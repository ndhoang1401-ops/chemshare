CREATE TYPE "support_ticket_status" AS ENUM (
    'OPEN',
    'IN_PROGRESS',
    'WAITING_FOR_USER',
    'RESOLVED'
);

CREATE TABLE "support_tickets" (
    "id" TEXT NOT NULL,
    "account_email" TEXT NOT NULL,
    "contact_email" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "access_expires_at" TIMESTAMP(3) NOT NULL,
    "status" "support_ticket_status" NOT NULL DEFAULT 'OPEN',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "support_tickets_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "support_ticket_replies" (
    "id" TEXT NOT NULL,
    "ticket_id" TEXT NOT NULL,
    "author_id" TEXT,
    "author_name" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "support_ticket_replies_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "support_tickets_status_updated_at_idx"
    ON "support_tickets"("status", "updated_at");

CREATE INDEX "support_tickets_created_at_idx"
    ON "support_tickets"("created_at");

CREATE INDEX "support_ticket_replies_ticket_id_created_at_idx"
    ON "support_ticket_replies"("ticket_id", "created_at");

ALTER TABLE "support_ticket_replies"
    ADD CONSTRAINT "support_ticket_replies_ticket_id_fkey"
    FOREIGN KEY ("ticket_id") REFERENCES "support_tickets"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "support_ticket_replies"
    ADD CONSTRAINT "support_ticket_replies_author_id_fkey"
    FOREIGN KEY ("author_id") REFERENCES "users"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
