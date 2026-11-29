CREATE TABLE "direct_conversations" (
    "id" TEXT NOT NULL,
    "user_a_id" TEXT NOT NULL,
    "user_b_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "direct_conversations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "direct_messages" (
    "id" TEXT NOT NULL,
    "conversation_id" TEXT NOT NULL,
    "sender_id" TEXT NOT NULL,
    "content" VARCHAR(2000) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "direct_messages_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "direct_conversations_user_a_id_user_b_id_key"
    ON "direct_conversations"("user_a_id", "user_b_id");

CREATE INDEX "direct_conversations_user_a_id_updated_at_idx"
    ON "direct_conversations"("user_a_id", "updated_at");

CREATE INDEX "direct_conversations_user_b_id_updated_at_idx"
    ON "direct_conversations"("user_b_id", "updated_at");

CREATE INDEX "direct_messages_conversation_id_created_at_idx"
    ON "direct_messages"("conversation_id", "created_at");

ALTER TABLE "direct_conversations"
    ADD CONSTRAINT "direct_conversations_user_a_id_fkey"
    FOREIGN KEY ("user_a_id") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "direct_conversations"
    ADD CONSTRAINT "direct_conversations_user_b_id_fkey"
    FOREIGN KEY ("user_b_id") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "direct_messages"
    ADD CONSTRAINT "direct_messages_conversation_id_fkey"
    FOREIGN KEY ("conversation_id") REFERENCES "direct_conversations"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "direct_messages"
    ADD CONSTRAINT "direct_messages_sender_id_fkey"
    FOREIGN KEY ("sender_id") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
