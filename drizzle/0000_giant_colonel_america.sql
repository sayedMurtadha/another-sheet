CREATE TABLE `timesheets` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`start` integer DEFAULT (unixepoch()) NOT NULL,
	`end` integer
);
