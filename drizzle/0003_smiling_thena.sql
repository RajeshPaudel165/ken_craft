ALTER TABLE "buyer_account" ADD COLUMN "tax_id" text;--> statement-breakpoint
ALTER TABLE "buyer_account" ADD COLUMN "mailing_list" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "buyer_user" ADD COLUMN "password_hash" text;