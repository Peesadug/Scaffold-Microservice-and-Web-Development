DROP INDEX `products_sku_unique`;--> statement-breakpoint
ALTER TABLE `products` ADD `code` text NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `satang` integer NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `available` integer DEFAULT true NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `products_code_unique` ON `products` (`code`);--> statement-breakpoint
ALTER TABLE `products` DROP COLUMN `sku`;--> statement-breakpoint
ALTER TABLE `products` DROP COLUMN `price_cents`;--> statement-breakpoint
ALTER TABLE `products` DROP COLUMN `created_at`;