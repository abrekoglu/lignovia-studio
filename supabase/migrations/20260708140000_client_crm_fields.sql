ALTER TABLE clients
  ADD COLUMN company_name text,
  ADD COLUMN tax_id text,
  ADD COLUMN billing_address text,
  ADD COLUMN shipping_address text,
  ADD COLUMN payment_notes text;
