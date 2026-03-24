import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/errors";
import logger from "../../utils/logger";
import { deleteFileIfExists } from "../../utils/multer";
import { UserRole } from "../../generated/prisma/enums";

export class UserServices {

    static async getAllUsers(page: string, limit: string) {
        const newLocal = `page is ${page} and limit is ${limit}`;
        console.log(newLocal)
        // logger.info("get all users service file");
        const users = await prisma.user.findMany({

            skip: (Number(page) - 1) * Number(limit),
            take: Number(limit),
            select: {
                email: true,
                first_name: true,
                last_name: true,
                role: true,
                isActive: true,
                profile_photo: true,
                phone_number: true
            }
        });
        return users;
    }

    static async getUsersByRole(role: UserRole, page: string, limit: string) {
        // logger.info("get users by role service file " + role);
        const users = await prisma.user.findMany({
            where: { role, isActive: true },
            skip: (Number(page) - 1) * Number(limit),
            take: Number(limit),
            select: {
                email: true,
                first_name: true,
                last_name: true,
                role: true,
                isActive: true,
                profile_photo: true,
                phone_number: true
            }
        });
        return users;
    }

    static async getUserByEmail(email: string) {
        // logger.info("get user by email service file " + email);
        const user = await prisma.user.findUnique({
            where: { email, isActive: true },
            select: {
                email: true,
                first_name: true,
                last_name: true,
                role: true,
                isActive: true,
                profile_photo: true,
                phone_number: true
            }
        });
        if (!user) {
            throw new AppError("User not found", 404);
        }
        return user;
    }

    static async updateUser(email: string, data: any) {
        // logger.info("update user service file " + email);
        const existingUser = await prisma.user.findUnique({ where: { email, isActive: true } });
        /*
        {"email":"admin1@autofix.com","first_name":"Ali","isActive":true,"isFirstTimeLogin":false,"last_name":"Ok","password":null,"phone_number":null,"profile_photo":null,"role":"ADMIN"}
        */
        if (!existingUser) {
            throw new AppError("User not found", 404);
        }

        const user = await prisma.user.update({
            where: { email },
            data: {
                first_name: data.first_name,
                last_name: data.last_name,
                phone_number: data.phone_number,
            },
            select: {
                first_name: true,
                last_name: true,
                email: true,
                role: true,
                isActive: true,
                profile_photo: true,
                phone_number: true
            }
        });
        console.log(user);
        return user;
    }

    static async deleteUser(email: string) {
        // logger.info("delete user service file " + email);
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (!existingUser) {
            throw new AppError("User not found", 404);
        }

        // Remove profile photo if exists and unique
        // if (existingUser.profile_photo && existingUser.profile_photo !== "default") {
        //     await deleteFileIfExists('uploads/users/' + existingUser.profile_photo);
        // }
        if (existingUser.role === UserRole.ADMIN) {
            throw new AppError("Admin cannot be deleted", 400);
        }
        const user = await prisma.user.update({
            where: { email },
            data: {
                isActive: false
            },
            select: {
                email: true,
                first_name: true,
                last_name: true,
                role: true,
                profile_photo: true,
                phone_number: true
            }
        });
        return user;
    }

    static async updateProfilePhoto(email: string, photo: string) {
        // logger.info("update profile photo service file " + email);
        const existingUser = await prisma.user.findUnique({ where: { email, isActive: true } });
        if (!existingUser) {
            throw new AppError("User not found", 404);
        }
        //delete old photo
        if (existingUser.profile_photo && existingUser.profile_photo !== "default") {
            deleteFileIfExists('uploads/users/' + existingUser.profile_photo);
        }

        const user = await prisma.user.update({
            where: { email },
            data: {
                profile_photo: photo
            },
            select: {
                email: true,
                first_name: true,
                last_name: true,
                role: true,
                profile_photo: true,
                phone_number: true
            }
        });
        return user;
    }
    static async getAllTechnicians() {
        // logger.info("get all technicians service file");
        const today = new Date();
        const startOfDay = new Date(today.setHours(0, 0, 0, 0));
        const endOfDay = new Date(today.setHours(23, 59, 59, 999));

        const technicians = await prisma.user.findMany({
            where: { role: "TECHNICIAN", isActive: true },
            select: {
                email: true,
                first_name: true,
                last_name: true,
                role: true,
                profile_photo: true,
                phone_number: true,
                Rating: {
                    select: {
                        rating: true
                    }
                },
                technicianBooking: {
                    where: {
                        booking: {
                            schedule_time: {
                                gte: startOfDay,
                                lte: endOfDay
                            },
                            status: {
                                notIn: ["CANCELLED", "REJECTED", "COMPLETED"]
                            }
                        }
                    },
                    select: {
                        booking_id: true
                    }
                }
            }
        });

        return technicians.map(tech => {
            const jobs_today_count = tech.technicianBooking.length;
            const rating = tech.Rating && tech.Rating.length > 0 
                ? tech.Rating.reduce((sum, r) => sum + r.rating, 0) / tech.Rating.length 
                : null;
            const { technicianBooking, Rating, ...rest } = tech;
            return {
                ...rest,
                rating,
                jobs_today_count
            };
        });
    }
    static async getAllCustomers() {
        // logger.info("get all customers service file");
        const customers = await prisma.user.findMany({
            where: { role: "CUSTOMER", isActive: true },
            select: {
                email: true,
                first_name: true,
                last_name: true,
                role: true,
                profile_photo: true,
                phone_number: true
            }
        });
        return customers;
    }
    static async getAllEngineers() {
        // logger.info("get all engineers service file");
        const today = new Date();
        const startOfDay = new Date(today.setHours(0, 0, 0, 0));
        const endOfDay = new Date(today.setHours(23, 59, 59, 999));

        const engineers = await prisma.user.findMany({
            where: { role: "ENGINEER", isActive: true },
            select: {
                email: true,
                first_name: true,
                last_name: true,
                role: true,
                profile_photo: true,
                phone_number: true,
                enginnerBooking: {
                    where: {
                        schedule_time: {
                            gte: startOfDay,
                            lte: endOfDay
                        },
                        status: {
                            notIn: ["CANCELLED", "REJECTED", "COMPLETED"]
                        }
                    },
                    select: {
                        id: true
                    }
                }
            }
        });

        return engineers.map(eng => {
            const jobs_today_count = eng.enginnerBooking.length;
            const { enginnerBooking, ...rest } = eng;
            return {
                ...rest,
                jobs_today_count
            };
        });
    }
    static async reactivateUser(email: string) {
        // logger.info("reactivate user service file " + email);
        // Find user ignoring isActive flag to check if they exist at all
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (!existingUser) {
            throw new AppError("User not found", 404);
        }

        if (existingUser.isActive) {
            throw new AppError("User is already active", 400);
        }

        const user = await prisma.user.update({
            where: { email },
            data: {
                isActive: true
            },
            select: {
                email: true,
                first_name: true,
                last_name: true,
                role: true,
                profile_photo: true,
                phone_number: true,
                isActive: true
            }
        });
        return user;
    }
}
