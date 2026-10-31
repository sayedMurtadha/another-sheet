CREATE TABLE `ramadan_periods` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `work_settings` (
	`id` integer PRIMARY KEY DEFAULT 1 NOT NULL,
	`normal_daily_minutes` integer DEFAULT 480 NOT NULL,
	`ramadan_daily_minutes` integer DEFAULT 360 NOT NULL
);
