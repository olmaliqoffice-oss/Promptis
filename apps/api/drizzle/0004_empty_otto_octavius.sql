ALTER TABLE "prompts" ADD COLUMN "rating_base_count" integer;--> statement-breakpoint
ALTER TABLE "prompts" ADD COLUMN "rating_base_sum" numeric(12, 2);--> statement-breakpoint
CREATE INDEX "comments_parent_idx" ON "comments" USING btree ("parent_id");--> statement-breakpoint
CREATE UNIQUE INDEX "comments_rating_user_uq" ON "comments" USING btree ("prompt_id","user_id") WHERE "comments"."kind" = 'rating';