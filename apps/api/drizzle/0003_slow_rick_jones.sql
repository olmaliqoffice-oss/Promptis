ALTER TABLE "assistant_messages" ADD COLUMN "reply_to_id" uuid;--> statement-breakpoint
ALTER TABLE "assistant_messages" ADD COLUMN "credits_charged" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "assistant_messages" ADD COLUMN "hold_id" uuid;--> statement-breakpoint
ALTER TABLE "content_plan_items" ADD COLUMN "message_id" uuid;--> statement-breakpoint
ALTER TABLE "assistant_messages" ADD CONSTRAINT "assistant_messages_reply_to_id_assistant_messages_id_fk" FOREIGN KEY ("reply_to_id") REFERENCES "public"."assistant_messages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assistant_messages" ADD CONSTRAINT "assistant_messages_hold_id_credit_holds_id_fk" FOREIGN KEY ("hold_id") REFERENCES "public"."credit_holds"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_plan_items" ADD CONSTRAINT "content_plan_items_message_id_assistant_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."assistant_messages"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "assistant_messages_profile_idx" ON "assistant_messages" USING btree ("profile_id","created_at");