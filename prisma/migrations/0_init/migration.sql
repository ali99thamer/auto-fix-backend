-- CreateTable
CREATE TABLE `User` (
    `email` VARCHAR(191) NOT NULL,
    `first_name` VARCHAR(191) NOT NULL,
    `last_name` VARCHAR(191) NOT NULL,
    `hashed_password` VARCHAR(191) NOT NULL,
    `role` ENUM('ENGINEER', 'ADMIN', 'CUSTOMER', 'TECHNICIAN', 'MANAGER') NOT NULL DEFAULT 'ENGINEER',
    `profile_photo` VARCHAR(191) NOT NULL,
    `phone_number` VARCHAR(191) NOT NULL,
    `isFirstTimeLogin` BOOLEAN NOT NULL DEFAULT true,
    `isActive` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `User_email_key`(`email`),
    PRIMARY KEY (`email`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Booking` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `enginner_email` VARCHAR(191) NULL,
    `customer_email` VARCHAR(191) NOT NULL,
    `locatoin` VARCHAR(191) NOT NULL,
    `status` ENUM('PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `schedule_time` DATETIME(3) NULL,

    UNIQUE INDEX `Booking_id_key`(`id`),
    INDEX `Booking_customer_email_fkey`(`customer_email`),
    INDEX `Booking_enginner_email_fkey`(`enginner_email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BookingImage` (
    `booking_id` INTEGER NOT NULL,
    `image` VARCHAR(191) NOT NULL,

    INDEX `BookingImage_booking_id_fkey`(`booking_id`),
    PRIMARY KEY (`image`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BookingTechnicians` (
    `booking_id` INTEGER NOT NULL,
    `technician_email` VARCHAR(191) NOT NULL,

    INDEX `BookingTechnicians_technician_email_fkey`(`technician_email`),
    PRIMARY KEY (`booking_id`, `technician_email`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Vehicle` (
    `VIN` VARCHAR(191) NOT NULL,
    `brand` VARCHAR(191) NOT NULL,
    `model` VARCHAR(191) NOT NULL,
    `year` INTEGER NOT NULL,
    `registration_number` VARCHAR(191) NOT NULL,
    `user_email` VARCHAR(191) NOT NULL,

    INDEX `Vehicle_user_email_fkey`(`user_email`),
    PRIMARY KEY (`VIN`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `VehicleBooking` (
    `booking_id` INTEGER NOT NULL,
    `vehicle_id` VARCHAR(191) NOT NULL,

    INDEX `VehicleBooking_vehicle_id_fkey`(`vehicle_id`),
    PRIMARY KEY (`booking_id`, `vehicle_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Rating` (
    `technician_email` VARCHAR(191) NOT NULL,
    `booking_id` INTEGER NOT NULL,
    `rating` INTEGER NOT NULL,
    `comment` TEXT NOT NULL,

    UNIQUE INDEX `Rating_booking_id_key`(`booking_id`),
    PRIMARY KEY (`technician_email`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Payment` (
    `payment_id` VARCHAR(191) NOT NULL,
    `booking_id` INTEGER NOT NULL,
    `ammount` DOUBLE NOT NULL,
    `status` ENUM('PENDING', 'COMPLETED') NOT NULL DEFAULT 'PENDING',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Payment_payment_id_key`(`payment_id`),
    UNIQUE INDEX `Payment_booking_id_key`(`booking_id`),
    PRIMARY KEY (`payment_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CreditCard` (
    `payment_id` VARCHAR(191) NOT NULL,
    `transaction_token` VARCHAR(191) NOT NULL,
    `last4digits` VARCHAR(191) NOT NULL,
    `card_type` ENUM('VISA', 'MASTERCARD') NOT NULL DEFAULT 'VISA',

    PRIMARY KEY (`payment_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CashDetails` (
    `payment_id` VARCHAR(191) NOT NULL,
    `technician_email` VARCHAR(191) NOT NULL,
    `receipt_number` INTEGER NOT NULL,
    `collected_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `CashDetails_technician_email_fkey`(`technician_email`),
    PRIMARY KEY (`payment_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Service` (
    `name` VARCHAR(191) NOT NULL,
    `price` DOUBLE NOT NULL,
    `type` ENUM('MAINTENANCE', 'REPAIR', 'DIAGNOSTIC', 'INSPECTION', 'OIL_CHANGE', 'BRAKE_SERVICE', 'TIRE_SERVICE', 'ALIGNMENT', 'BATTERY_SERVICE', 'ENGINE_SERVICE', 'TRANSMISSION', 'ELECTRICAL', 'AIR_CONDITIONING', 'COOLING_SYSTEM', 'EXHAUST_SYSTEM', 'SUSPENSION', 'BODYWORK', 'PAINTING', 'EMERGENCY') NOT NULL DEFAULT 'MAINTENANCE',
    `description` TEXT NOT NULL,
    `duration` INTEGER NOT NULL,
    `image` VARCHAR(191) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`name`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ServiceBooking` (
    `booking_id` INTEGER NOT NULL,
    `service_id` VARCHAR(191) NOT NULL,

    INDEX `ServiceBooking_service_id_fkey`(`service_id`),
    PRIMARY KEY (`booking_id`, `service_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ServiceAudit` (
    `id` VARCHAR(191) NOT NULL,
    `service_name` VARCHAR(191) NOT NULL,
    `user_email` VARCHAR(191) NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `change_data` LONGTEXT NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `ServiceAudit_id_key`(`id`),
    INDEX `ServiceAudit_service_name_fkey`(`service_name`),
    INDEX `ServiceAudit_user_email_fkey`(`user_email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Inventory` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `quantity` INTEGER NOT NULL,
    `price` DOUBLE NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Inventory_id_key`(`id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ServiceInventory` (
    `service_name` VARCHAR(191) NOT NULL,
    `inventory_id` VARCHAR(191) NOT NULL,
    `quantity` INTEGER NOT NULL,

    INDEX `ServiceInventory_inventory_id_fkey`(`inventory_id`),
    PRIMARY KEY (`service_name`, `inventory_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BookingInventory` (
    `booking_id` INTEGER NOT NULL,
    `inventory_id` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `BookingInventory_booking_id_key`(`booking_id`),
    PRIMARY KEY (`inventory_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `InventoryAudit` (
    `id` VARCHAR(191) NOT NULL,
    `inventory_id` VARCHAR(191) NOT NULL,
    `user_email` VARCHAR(191) NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `change_data` LONGTEXT NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `InventoryAudit_id_key`(`id`),
    INDEX `InventoryAudit_inventory_id_fkey`(`inventory_id`),
    INDEX `InventoryAudit_user_email_fkey`(`user_email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `OTP` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `verified` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `OTP_id_key`(`id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_customer_email_fkey` FOREIGN KEY (`customer_email`) REFERENCES `User`(`email`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_enginner_email_fkey` FOREIGN KEY (`enginner_email`) REFERENCES `User`(`email`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BookingImage` ADD CONSTRAINT `BookingImage_booking_id_fkey` FOREIGN KEY (`booking_id`) REFERENCES `Booking`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BookingTechnicians` ADD CONSTRAINT `BookingTechnicians_booking_id_fkey` FOREIGN KEY (`booking_id`) REFERENCES `Booking`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BookingTechnicians` ADD CONSTRAINT `BookingTechnicians_technician_email_fkey` FOREIGN KEY (`technician_email`) REFERENCES `User`(`email`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Vehicle` ADD CONSTRAINT `Vehicle_user_email_fkey` FOREIGN KEY (`user_email`) REFERENCES `User`(`email`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VehicleBooking` ADD CONSTRAINT `VehicleBooking_booking_id_fkey` FOREIGN KEY (`booking_id`) REFERENCES `Booking`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `VehicleBooking` ADD CONSTRAINT `VehicleBooking_vehicle_id_fkey` FOREIGN KEY (`vehicle_id`) REFERENCES `Vehicle`(`VIN`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Rating` ADD CONSTRAINT `Rating_booking_id_fkey` FOREIGN KEY (`booking_id`) REFERENCES `Booking`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Rating` ADD CONSTRAINT `Rating_technician_email_fkey` FOREIGN KEY (`technician_email`) REFERENCES `User`(`email`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_booking_id_fkey` FOREIGN KEY (`booking_id`) REFERENCES `Booking`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CreditCard` ADD CONSTRAINT `CreditCard_payment_id_fkey` FOREIGN KEY (`payment_id`) REFERENCES `Payment`(`payment_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CashDetails` ADD CONSTRAINT `CashDetails_payment_id_fkey` FOREIGN KEY (`payment_id`) REFERENCES `Payment`(`payment_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CashDetails` ADD CONSTRAINT `CashDetails_technician_email_fkey` FOREIGN KEY (`technician_email`) REFERENCES `User`(`email`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ServiceBooking` ADD CONSTRAINT `ServiceBooking_booking_id_fkey` FOREIGN KEY (`booking_id`) REFERENCES `Booking`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ServiceBooking` ADD CONSTRAINT `ServiceBooking_service_id_fkey` FOREIGN KEY (`service_id`) REFERENCES `Service`(`name`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ServiceAudit` ADD CONSTRAINT `ServiceAudit_service_name_fkey` FOREIGN KEY (`service_name`) REFERENCES `Service`(`name`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ServiceAudit` ADD CONSTRAINT `ServiceAudit_user_email_fkey` FOREIGN KEY (`user_email`) REFERENCES `User`(`email`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ServiceInventory` ADD CONSTRAINT `ServiceInventory_inventory_id_fkey` FOREIGN KEY (`inventory_id`) REFERENCES `Inventory`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ServiceInventory` ADD CONSTRAINT `ServiceInventory_service_name_fkey` FOREIGN KEY (`service_name`) REFERENCES `Service`(`name`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BookingInventory` ADD CONSTRAINT `BookingInventory_booking_id_fkey` FOREIGN KEY (`booking_id`) REFERENCES `Booking`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BookingInventory` ADD CONSTRAINT `BookingInventory_inventory_id_fkey` FOREIGN KEY (`inventory_id`) REFERENCES `Inventory`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InventoryAudit` ADD CONSTRAINT `InventoryAudit_inventory_id_fkey` FOREIGN KEY (`inventory_id`) REFERENCES `Inventory`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `InventoryAudit` ADD CONSTRAINT `InventoryAudit_user_email_fkey` FOREIGN KEY (`user_email`) REFERENCES `User`(`email`) ON DELETE RESTRICT ON UPDATE CASCADE;

