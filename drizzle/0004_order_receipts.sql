CREATE TABLE order_receipts (
  id TEXT PRIMARY KEY NOT NULL,
  customer_type TEXT NOT NULL,
  request_key TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL,
  details TEXT NOT NULL,
  sent_id TEXT,
  retry_after INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX order_receipts_pending ON order_receipts(sent_id, retry_after, created_at);
