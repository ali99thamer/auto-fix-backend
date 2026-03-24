-- 1. Disable foreign key checks
SET FOREIGN_KEY_CHECKS = 0;

-- 2. Drop the existing Primary Key
ALTER TABLE `Rating` DROP PRIMARY KEY;

-- 3. Add the new AUTO_INCREMENT id column
-- This will automatically assign '1' to your existing row.
ALTER TABLE `Rating` ADD COLUMN `id` INTEGER NOT NULL AUTO_INCREMENT PRIMARY KEY;

-- 4. Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;