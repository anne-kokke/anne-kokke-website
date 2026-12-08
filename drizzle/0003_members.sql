CREATE TABLE members (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  birth_month INTEGER CHECK (birth_month BETWEEN 1 AND 12),
  enrolled_at TEXT NOT NULL,
  enrolled_year INTEGER NOT NULL,
  marketing_consent INTEGER NOT NULL CHECK (marketing_consent IN (0, 1))
);
--> statement-breakpoint
CREATE TABLE member_orders (
  id TEXT PRIMARY KEY NOT NULL,
  member_id TEXT NOT NULL REFERENCES members(id),
  request_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  calendar_year INTEGER NOT NULL,
  items TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  delivery_method TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  subtotal_satang INTEGER NOT NULL,
  shipping_satang INTEGER NOT NULL,
  discount_satang INTEGER NOT NULL,
  discount_type TEXT NOT NULL,
  birthday_units INTEGER NOT NULL CHECK (birthday_units BETWEEN 0 AND 3),
  warranty_until TEXT NOT NULL,
  UNIQUE (member_id, request_id)
);
--> statement-breakpoint
CREATE INDEX member_orders_history ON member_orders (member_id, created_at DESC, id DESC);
--> statement-breakpoint
CREATE INDEX member_orders_benefits ON member_orders (member_id, calendar_year, discount_type);
--> statement-breakpoint
CREATE TABLE member_offers (
  product_path TEXT PRIMARY KEY NOT NULL,
  price_satang INTEGER NOT NULL CHECK (price_satang > 0),
  starts_on TEXT NOT NULL,
  ends_on TEXT NOT NULL CHECK (ends_on >= starts_on)
);
