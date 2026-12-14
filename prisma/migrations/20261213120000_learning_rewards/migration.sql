CREATE TABLE "quiz_questions" (
    "id" TEXT NOT NULL,
    "document_id" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "options" JSONB NOT NULL,
    "correct_index" INTEGER NOT NULL,
    "explanation" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "quiz_questions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "quiz_attempts" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "document_id" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "quiz_attempts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "reward_events" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "points" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "source_id" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "reward_events_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "reward_events_user_id_reason_source_id_key"
    ON "reward_events"("user_id", "reason", "source_id");
CREATE INDEX "quiz_questions_document_id_sort_order_idx"
    ON "quiz_questions"("document_id", "sort_order");
CREATE INDEX "quiz_attempts_user_id_created_at_idx"
    ON "quiz_attempts"("user_id", "created_at");
CREATE INDEX "quiz_attempts_document_id_created_at_idx"
    ON "quiz_attempts"("document_id", "created_at");
CREATE INDEX "reward_events_user_id_created_at_idx"
    ON "reward_events"("user_id", "created_at");

ALTER TABLE "quiz_questions"
    ADD CONSTRAINT "quiz_questions_document_id_fkey"
    FOREIGN KEY ("document_id") REFERENCES "documents"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "quiz_attempts"
    ADD CONSTRAINT "quiz_attempts_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "quiz_attempts"
    ADD CONSTRAINT "quiz_attempts_document_id_fkey"
    FOREIGN KEY ("document_id") REFERENCES "documents"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "reward_events"
    ADD CONSTRAINT "reward_events_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
