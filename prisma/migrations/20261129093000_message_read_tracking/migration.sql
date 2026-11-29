ALTER TABLE "direct_conversations"
    ADD COLUMN "user_a_read_at" TIMESTAMP(3),
    ADD COLUMN "user_b_read_at" TIMESTAMP(3);
