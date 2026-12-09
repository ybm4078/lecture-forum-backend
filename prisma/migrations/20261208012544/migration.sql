-- AlterTable
ALTER TABLE `User` MODIFY `nickname` VARCHAR(191) NULL,
    MODIFY `email` VARCHAR(191) NULL,
    MODIFY `phoneNumber` VARCHAR(191) NULL,
    MODIFY `gender` ENUM('MALE', 'FEMALE') NULL;
