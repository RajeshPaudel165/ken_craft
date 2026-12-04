-- Audit log is append-only: block UPDATE, DELETE and TRUNCATE.
CREATE OR REPLACE FUNCTION audit_log_block_changes() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'audit_log is append-only';
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE TRIGGER audit_log_no_update_delete
  BEFORE UPDATE OR DELETE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION audit_log_block_changes();
--> statement-breakpoint
CREATE TRIGGER audit_log_no_truncate
  BEFORE TRUNCATE ON audit_log
  FOR EACH STATEMENT EXECUTE FUNCTION audit_log_block_changes();
--> statement-breakpoint
-- Partial-match search on style name and SKU.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
--> statement-breakpoint
CREATE INDEX product_name_trgm_idx ON product USING gin (name gin_trgm_ops);
--> statement-breakpoint
CREATE INDEX product_style_trgm_idx ON product USING gin (style_number gin_trgm_ops);
--> statement-breakpoint
CREATE INDEX variant_sku_trgm_idx ON variant USING gin (sku gin_trgm_ops);
