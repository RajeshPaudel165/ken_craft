CREATE TABLE "favorite" (
	"buyer_user_id" uuid NOT NULL,
	"style" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "favorite_buyer_user_id_style_pk" PRIMARY KEY("buyer_user_id","style")
);
--> statement-breakpoint
ALTER TABLE "buyer_user" ADD COLUMN "notify_shipping" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "buyer_user" ADD COLUMN "default_term" "payment_term";--> statement-breakpoint
ALTER TABLE "favorite" ADD CONSTRAINT "favorite_buyer_user_id_buyer_user_id_fk" FOREIGN KEY ("buyer_user_id") REFERENCES "public"."buyer_user"("id") ON DELETE cascade ON UPDATE no action;