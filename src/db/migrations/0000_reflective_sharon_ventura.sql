-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE TABLE `files` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`filename` varchar(255) NOT NULL,
	`original_name` varchar(255) NOT NULL,
	`extension` varchar(50),
	`mime_type` varchar(100),
	`size` bigint,
	`upload_date` timestamp DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `files_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`jti` varchar(100) NOT NULL,
	`refresh_token` varchar(500) NOT NULL,
	`device_info` varchar(255),
	`issued_at` timestamp DEFAULT (CURRENT_TIMESTAMP),
	`expires_at` timestamp NOT NULL,
	`revoked` tinyint(1) DEFAULT 0,
	CONSTRAINT `sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`identifier` varchar(255) NOT NULL,
	`password_hash` varchar(255) NOT NULL,
	`created_at` timestamp DEFAULT (CURRENT_TIMESTAMP),
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `identifier` UNIQUE(`identifier`)
);
--> statement-breakpoint
ALTER TABLE `files` ADD CONSTRAINT `files_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `user_id` ON `files` (`user_id`);--> statement-breakpoint
CREATE INDEX `user_id` ON `sessions` (`user_id`);
*/