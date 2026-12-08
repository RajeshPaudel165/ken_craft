ALTER TABLE "orders" ADD COLUMN "staff_note" text;--> statement-breakpoint
ALTER TABLE "variant" ADD COLUMN "availability" text DEFAULT 'in' NOT NULL;