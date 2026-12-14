CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY, name text NOT NULL, category text NOT NULL,
  price_piasters integer NOT NULL CHECK(price_piasters >= 0),
  stock integer NOT NULL CHECK(stock >= 0),
  image text NOT NULL DEFAULT '', usage text NOT NULL DEFAULT '', video text NOT NULL DEFAULT '',
  active boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY, value jsonb NOT NULL
);
INSERT INTO settings(key,value) VALUES ('store','{"acceptingOrders":false,"paymentMethods":[],"shippingRates":{},"support":[],"confirmation":[],"socials":[]}'::jsonb)
ON CONFLICT (key) DO NOTHING;
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY, request_id uuid UNIQUE NOT NULL, customer_name text NOT NULL,
  phone text NOT NULL, governorate text NOT NULL, city text NOT NULL, address text NOT NULL,
  payment_method text NOT NULL, status text NOT NULL DEFAULT 'new' CHECK(status IN ('new','confirmed','shipping','delivered','cancelled')),
  subtotal_piasters integer NOT NULL, shipping_piasters integer NOT NULL, total_piasters integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS order_items (
  order_id uuid NOT NULL REFERENCES orders(id), product_id uuid NOT NULL REFERENCES products(id),
  product_name text NOT NULL, quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 20),
  unit_price_piasters integer NOT NULL CHECK(unit_price_piasters>=0), PRIMARY KEY(order_id,product_id)
);
CREATE TABLE IF NOT EXISTS staff (
  username text PRIMARY KEY, salt text NOT NULL, password_hash text NOT NULL,
  role text NOT NULL CHECK(role IN ('admin','confirmation')), active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS staff_sessions (
  token_hash text PRIMARY KEY, username text NOT NULL REFERENCES staff(username),
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS orders_created_idx ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);
