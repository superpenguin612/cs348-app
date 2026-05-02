
CREATE INDEX IF NOT EXISTS "watch_statuses_userId_status_idx"
  ON "watch_statuses" ("userId", "status");

CREATE INDEX IF NOT EXISTS "watch_statuses_userId_rating_idx"
  ON "watch_statuses" ("userId", "rating");
