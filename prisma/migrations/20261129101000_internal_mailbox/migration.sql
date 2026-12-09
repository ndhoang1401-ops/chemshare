CREATE TABLE "internal_mailboxes" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "internal_mailboxes_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "internal_mailbox_messages" (
    "id" TEXT NOT NULL,
    "mailbox_id" TEXT NOT NULL,
    "from_name" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body_text" TEXT NOT NULL,
    "action_url" TEXT,
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "internal_mailbox_messages_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "internal_mailbox_sessions" (
    "id" TEXT NOT NULL,
    "mailbox_id" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "internal_mailbox_sessions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "internal_mailboxes_user_id_key"
    ON "internal_mailboxes"("user_id");

CREATE INDEX "internal_mailbox_messages_mailbox_id_created_at_idx"
    ON "internal_mailbox_messages"("mailbox_id", "created_at");

CREATE INDEX "internal_mailbox_messages_mailbox_id_is_read_created_at_idx"
    ON "internal_mailbox_messages"("mailbox_id", "is_read", "created_at");

CREATE UNIQUE INDEX "internal_mailbox_sessions_token_hash_key"
    ON "internal_mailbox_sessions"("token_hash");

CREATE INDEX "internal_mailbox_sessions_mailbox_id_expires_at_idx"
    ON "internal_mailbox_sessions"("mailbox_id", "expires_at");

ALTER TABLE "internal_mailboxes"
    ADD CONSTRAINT "internal_mailboxes_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "internal_mailbox_messages"
    ADD CONSTRAINT "internal_mailbox_messages_mailbox_id_fkey"
    FOREIGN KEY ("mailbox_id") REFERENCES "internal_mailboxes"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "internal_mailbox_sessions"
    ADD CONSTRAINT "internal_mailbox_sessions_mailbox_id_fkey"
    FOREIGN KEY ("mailbox_id") REFERENCES "internal_mailboxes"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
