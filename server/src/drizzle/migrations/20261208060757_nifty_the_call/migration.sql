CREATE TABLE `book_categories` (
	`id` text PRIMARY KEY,
	`name` text(100) NOT NULL UNIQUE,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `bookmarks` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`book_id` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	CONSTRAINT `fk_bookmarks_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_bookmarks_book_id_books_id_fk` FOREIGN KEY (`book_id`) REFERENCES `books`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE TABLE `books` (
	`id` text PRIMARY KEY,
	`isbn` text(20) NOT NULL UNIQUE,
	`title` text(255) NOT NULL,
	`description` text NOT NULL,
	`author` text(255) NOT NULL,
	`publisher` text(255) NOT NULL,
	`publish_date` text NOT NULL,
	`language` text(50) NOT NULL,
	`pages` integer NOT NULL,
	`cover` text(500) NOT NULL,
	`category_id` text,
	`price` numeric NOT NULL,
	`discount` numeric DEFAULT '0' NOT NULL,
	`stock` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	CONSTRAINT `fk_books_category_id_book_categories_id_fk` FOREIGN KEY (`category_id`) REFERENCES `book_categories`(`id`) ON DELETE SET NULL,
	CONSTRAINT "books_discount_check" CHECK("discount" >= 0),
	CONSTRAINT "books_stock_check" CHECK("stock" >= 0),
	CONSTRAINT "books_price_check" CHECK("price" > 0),
	CONSTRAINT "books_discount_percentage_check" CHECK("discount" <= 100)
);
--> statement-breakpoint
CREATE TABLE `carts` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`book_id` text NOT NULL,
	`quantity` integer DEFAULT 1 NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	CONSTRAINT `fk_carts_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_carts_book_id_books_id_fk` FOREIGN KEY (`book_id`) REFERENCES `books`(`id`) ON DELETE CASCADE,
	CONSTRAINT "carts_quantity_check" CHECK("quantity" > 0)
);
--> statement-breakpoint
CREATE TABLE `payment_methods` (
	`id` text PRIMARY KEY,
	`code` text(50) NOT NULL UNIQUE,
	`name` text(100) NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`book_id` text NOT NULL,
	`rating` integer NOT NULL,
	`description` text NOT NULL,
	`like_count` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	CONSTRAINT `fk_reviews_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_reviews_book_id_books_id_fk` FOREIGN KEY (`book_id`) REFERENCES `books`(`id`) ON DELETE CASCADE,
	CONSTRAINT "reviews_rating_check" CHECK("rating" BETWEEN 1 AND 5)
);
--> statement-breakpoint
CREATE TABLE `transaction_details` (
	`id` text PRIMARY KEY,
	`transaction_history_id` text NOT NULL,
	`book_id` text,
	`book_isbn` text(20) NOT NULL,
	`book_title` text(255) NOT NULL,
	`price` numeric NOT NULL,
	`discount` numeric DEFAULT '0' NOT NULL,
	`quantity` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	CONSTRAINT `fk_transaction_details_transaction_history_id_transaction_histories_id_fk` FOREIGN KEY (`transaction_history_id`) REFERENCES `transaction_histories`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_transaction_details_book_id_books_id_fk` FOREIGN KEY (`book_id`) REFERENCES `books`(`id`) ON DELETE SET NULL,
	CONSTRAINT "transaction_details_quantity_check" CHECK("quantity" > 0),
	CONSTRAINT "transaction_details_discount_check" CHECK("discount" >= 0),
	CONSTRAINT "transaction_details_price_check" CHECK("price" > 0)
);
--> statement-breakpoint
CREATE TABLE `transaction_histories` (
	`id` text PRIMARY KEY,
	`code` text(50) NOT NULL UNIQUE,
	`user_id` text NOT NULL,
	`payment_method_id` text NOT NULL,
	`voucher_id` text,
	`user_name` text(255) NOT NULL,
	`phone_number` text(30) NOT NULL,
	`address` text NOT NULL,
	`subtotal` numeric NOT NULL,
	`total_discount` numeric DEFAULT '0' NOT NULL,
	`total_amount` numeric NOT NULL,
	`status` text DEFAULT 'PENDING' NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`paid_at` integer,
	CONSTRAINT `fk_transaction_histories_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT,
	CONSTRAINT `fk_transaction_histories_payment_method_id_payment_methods_id_fk` FOREIGN KEY (`payment_method_id`) REFERENCES `payment_methods`(`id`) ON DELETE RESTRICT,
	CONSTRAINT `fk_transaction_histories_voucher_id_vouchers_id_fk` FOREIGN KEY (`voucher_id`) REFERENCES `vouchers`(`id`) ON DELETE SET NULL,
	CONSTRAINT "transaction_histories_subtotal_check" CHECK("subtotal" > 0),
	CONSTRAINT "transaction_histories_total_discount_check" CHECK("total_discount" >= 0),
	CONSTRAINT "transaction_histories_total_amount_check" CHECK("total_amount" > 0)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY,
	`name` text(255) NOT NULL,
	`email` text(255) NOT NULL UNIQUE,
	`password_hash` text(255) NOT NULL,
	`gender` text NOT NULL,
	`phone_number` text(30) NOT NULL,
	`address` text NOT NULL,
	`profile_picture` text(500),
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `voucher_types` (
	`id` text PRIMARY KEY,
	`name` text(100) NOT NULL UNIQUE,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `vouchers` (
	`id` text PRIMARY KEY,
	`code` text(50) NOT NULL UNIQUE,
	`title` text(255) NOT NULL,
	`description` text NOT NULL,
	`voucher_type_id` text,
	`discount_type` text NOT NULL,
	`discount_value` numeric NOT NULL,
	`max_discount` numeric,
	`min_transaction` numeric DEFAULT '0' NOT NULL,
	`start_date` integer NOT NULL,
	`end_date` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	CONSTRAINT `fk_vouchers_voucher_type_id_voucher_types_id_fk` FOREIGN KEY (`voucher_type_id`) REFERENCES `voucher_types`(`id`) ON DELETE RESTRICT,
	CONSTRAINT "vouchers_discount_value_check" CHECK("discount_value" > 0),
	CONSTRAINT "vouchers_min_transaction_check" CHECK("min_transaction" >= 0),
	CONSTRAINT "vouchers_max_discount_check" CHECK("max_discount" >= 0),
	CONSTRAINT "vouchers_start_date_check" CHECK("start_date" < "end_date")
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bookmarks_user_book_unique` ON `bookmarks` (`user_id`,`book_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `carts_user_book_unique` ON `carts` (`user_id`,`book_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `reviews_user_book_unique` ON `reviews` (`user_id`,`book_id`);