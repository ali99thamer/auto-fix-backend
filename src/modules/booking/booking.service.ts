import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/errors";
import logger from "../../utils/logger";

export class BookingServices {
    static async createBooking(
        customerEmail: string,
        serviceNames: string[],
        location: string,
        vehicleData: any,
        paymentData: { method: 'CASH' | 'CREDIT_CARD', cardDetails?: any }
    ) {
        // logger.info(`Create booking service for ${customerEmail}`);
        // logger.info("vehicle data vin " + vehicleData.VIN)
        // 1. Handle Vehicle
        let vehicleId = vehicleData.VIN;

        const existVehicle = await prisma.vehicle.findUnique({ where: { VIN: vehicleData.VIN } });
        if (!existVehicle) {
            throw new AppError("Vehicle not found", 404);
        }
        //if car belong to another user throw error
        if (existVehicle.user_email !== customerEmail) {
            throw new AppError("Vehicle belong to another user", 404);
        }

        //check if services exist and calculate total price
        const existServices = await prisma.service.findMany({ where: { name: { in: serviceNames } } });
        if (existServices.length !== serviceNames.length) {
            throw new AppError("Some services not found", 404);
        }

        const totalAmount = existServices.reduce((sum, service) => sum + service.price, 0);

        // 2. Create Booking
        const booking = await prisma.booking.create({
            data: {
                customer: { connect: { email: customerEmail } },
                locatoin: location,
                status: "PENDING",
                // schedule_time: new Date(), // Now optional
                vehicles: {
                    create: {
                        vehicle: { connect: { VIN: vehicleId } }
                    }
                },
                services: {
                    create: serviceNames.map(name => ({
                        service: { connect: { name } }
                    }))
                },
                payment: {
                    create: {
                        payment_id: `PAY-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                        ammount: totalAmount,
                        status: "PENDING",
                        // If Credit Card, add details
                        ...(paymentData.method === 'CREDIT_CARD' ? {
                            creditCard: {
                                create: {
                                    transaction_token: paymentData.cardDetails.token,
                                    last4digits: paymentData.cardDetails.last4digits,
                                    card_type: paymentData.cardDetails.type || "VISA"
                                }
                            }
                        } : {})
                    }
                }
            },
            include: {
                services: true,
                payment: true
            }
        });

        // 3. Auto-Add Inventory Items
        // Find ServiceInventory items for selected services
        const serviceInventories = await prisma.serviceInventory.findMany({
            where: { service_name: { in: serviceNames } }
        });

        // Create BookingInventory records
        if (serviceInventories.length > 0) {
            await prisma.bookingInventory.createMany({
                data: serviceInventories.map(si => ({
                    booking_id: booking.id,
                    inventory_id: si.inventory_id
                })),
                skipDuplicates: true
            });
        }

        return booking;
    }

    static async assignStaff(bookingId: number, engineerEmail: string, technicianEmails: string[], scheduleTime: Date) {
        // logger.info(`Assign staff service for booking ${bookingId}`);

        const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
        if (!booking) {
            throw new AppError("Booking not found", 404);
        }

        if (booking.status === "COMPLETED") {
            throw new AppError("Cannot assign staff to a completed booking", 400);
        }

        //check if engineer exist
        const engineer = await prisma.user.findUnique({ where: { email: engineerEmail } });
        if (!engineer) {
            throw new AppError("Engineer not found", 404);
        }
        //check if technicians exist
        const technicians = await prisma.user.findMany({ where: { email: { in: technicianEmails } } });
        if (technicians.length !== technicianEmails.length) {
            throw new AppError("Some technicians not found", 404);
        }

        const startOfDay = new Date(scheduleTime);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(scheduleTime);
        endOfDay.setHours(23, 59, 59, 999);

        // Check engineer overlap
        const bookingsOnDate = await prisma.booking.findMany({
            where: {
                id: { not: bookingId },
                OR: [
                    { enginner_email: engineerEmail },
                    {
                        technicians: {
                            some: { technician_email: { in: technicianEmails } }
                        }
                    }
                ],
                schedule_time: {
                    gte: startOfDay,
                    lte: endOfDay
                },
                status: {
                    notIn: ["CANCELLED", "REJECTED", "COMPLETED"]
                }
            },
            include: {
                services: {
                    include: {
                        service: true
                    }
                },
                technicians: true
            }
        });

        // 1. Calculate current booking duration
        const currentBookingServices = await prisma.serviceBooking.findMany({
            where: { booking_id: bookingId },
            include: { service: true }
        });
        const currentDurationMinutes = currentBookingServices.reduce((sum, s) => sum + (s.service.duration || 0), 0) + 30;
        const currentEndTime = new Date(scheduleTime.getTime() + currentDurationMinutes * 60000);

        // 2. Check Overlaps
        for (const existing of bookingsOnDate) {
            if (!existing.schedule_time) continue;

            const existingDurationMinutes = existing.services.reduce((sum, s) => sum + (s.service.duration || 0), 0) + 30;
            const existingEndTime = new Date(existing.schedule_time.getTime() + existingDurationMinutes * 60000);

            // Overlap check: (StartA < EndB) && (StartB < EndA)
            if (scheduleTime < existingEndTime && existing.schedule_time < currentEndTime) {
                // Determine if it's the engineer or a technician that overlaps
                if (existing.enginner_email === engineerEmail) {
                    throw new AppError(`Engineer already has a booking from ${existing.schedule_time.toLocaleTimeString()} to ${existingEndTime.toLocaleTimeString()}`, 400);
                }

                const overlappingTech = existing.technicians.find(t => technicianEmails.includes(t.technician_email));
                if (overlappingTech) {
                    throw new AppError(`Technician ${overlappingTech.technician_email} already has a booking from ${existing.schedule_time.toLocaleTimeString()} to ${existingEndTime.toLocaleTimeString()}`, 400);
                }
            }
        }

        // Update booking: assign engineer, set time, change status
        await prisma.booking.update({
            where: { id: bookingId },
            data: {
                enginner: { connect: { email: engineerEmail } },
                schedule_time: scheduleTime,
                status: booking.status === "PENDING" ? "CONFIRMED" : booking.status,
                technicians: {
                    deleteMany: {},
                    create: technicianEmails.map(email => ({
                        technician: { connect: { email } }
                    }))
                }
            }
        });

        return { message: "Booking assigned successfully" };
    }

    static async getMyBookings(email: string) {
        console.log(email);
        // logger.info(`Get my bookings service for ${email}`);
        return await prisma.booking.findMany({
            where: { customer_email: email },
            select: {
                id: true,
                customer_email: false,
                locatoin: true,
                status: true,
                created_at: true,
                schedule_time: true,
                enginner_email: false,

                services: {
                    select: {
                        service: true,
                    }
                },
                vehicles: {
                    select: {
                        vehicle: {
                            select: {
                                model: true,
                                year: true,
                                brand: true,
                                registration_number: true,
                                VIN: true,
                                user: {
                                    select: {
                                        email: true,
                                        first_name: true,
                                        last_name: true,
                                        hashed_password: false,
                                        role: true,
                                        profile_photo: true,
                                        phone_number: true,
                                        isFirstTimeLogin: false,
                                        isActive: true
                                    }
                                }
                            }
                        }
                    }
                },
                enginner: {
                    select: {
                        email: true,
                        first_name: true,
                        last_name: true,
                        hashed_password: false,
                        role: true,
                        profile_photo: true,
                        phone_number: true,
                        isFirstTimeLogin: false,
                        isActive: true
                    }
                },
                customer: {
                    select: {
                        email: true,
                        first_name: true,
                        last_name: true,
                        hashed_password: false,
                        role: true,
                        profile_photo: true,
                        phone_number: true,
                        isFirstTimeLogin: false,
                        isActive: true
                    }
                },
                technicians: {
                    select: {
                        technician: {
                            select: {
                                email: true,
                                first_name: true,
                                last_name: true,
                                hashed_password: false,
                                role: true,
                                profile_photo: true,
                                phone_number: true,
                                isFirstTimeLogin: false,
                                isActive: true
                            }
                        }
                    }
                }
            },
        });
    }

    static async getRecentBookings(email: string, limit: number = 3) {
        // logger.info(`Get recent bookings service for ${email} limit ${limit}`);
        return await prisma.booking.findMany({
            where: { customer_email: email },
            take: limit,
            orderBy: { created_at: 'desc' },
            include: {
                services: true,
                vehicles: true,
                enginner: true
            }
        });
    }

    static async getAllBookings(page: number, limit: number) {
        // logger.info(`Get all bookings service page ${page} limit ${limit}`);
        const skip = (page - 1) * limit;
        return await prisma.booking.findMany({
            skip,
            take: limit,
            select: {
                id: true,
                customer_email: false,
                locatoin: true,
                status: true,
                created_at: true,
                schedule_time: true,
                enginner_email: false,

                services: {
                    select: {
                        service: true,
                    }
                },
                vehicles: {
                    select: {
                        vehicle: {
                            select: {
                                model: true,
                                year: true,
                                brand: true,
                                registration_number: true,
                                user: {
                                    select: {
                                        email: true,
                                        first_name: true,
                                        last_name: true,
                                        hashed_password: false,
                                        role: true,
                                        profile_photo: true,
                                        phone_number: true,
                                        isFirstTimeLogin: false,
                                        isActive: true
                                    }
                                }
                            }
                        }
                    }
                },
                enginner: {
                    select: {
                        email: true,
                        first_name: true,
                        last_name: true,
                        hashed_password: false,
                        role: true,
                        profile_photo: true,
                        phone_number: true,
                        isFirstTimeLogin: false,
                        isActive: true
                    }
                },
                customer: {
                    select: {
                        email: true,
                        first_name: true,
                        last_name: true,
                        hashed_password: false,
                        role: true,
                        profile_photo: true,
                        phone_number: true,
                        isFirstTimeLogin: false,
                        isActive: true
                    }
                },
                technicians: {
                    select: {
                        technician: {
                            select: {
                                email: true,
                                first_name: true,
                                last_name: true,
                                hashed_password: false,
                                role: true,
                                profile_photo: true,
                                phone_number: true,
                                isFirstTimeLogin: false,
                                isActive: true
                            }
                        }
                    }
                }
            },
            orderBy: { created_at: 'desc' }
        });
    }

    static async getBookingsByDate(date: Date) {
        // logger.info(`Get bookings by date service ${date}`);
        // Create start and end of day based on the provided date

        const startOfDay = new Date(date);

        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        return await prisma.booking.findMany({
            where: {
                schedule_time: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            },
            select: {
                id: true,
                customer_email: false,
                locatoin: true,
                status: true,
                created_at: true,
                schedule_time: true,
                enginner_email: false,

                services: {
                    select: {
                        service: true,
                    }
                },
                vehicles: {
                    select: {
                        vehicle: {
                            select: {
                                model: true,
                                year: true,
                                brand: true,
                                registration_number: true,
                                user: {
                                    select: {
                                        email: true,
                                        first_name: true,
                                        last_name: true,
                                        hashed_password: false,
                                        role: true,
                                        profile_photo: true,
                                        phone_number: true,
                                        isFirstTimeLogin: false,
                                        isActive: true
                                    }
                                }
                            }
                        }
                    }
                },
                enginner: {
                    select: {
                        email: true,
                        first_name: true,
                        last_name: true,
                        hashed_password: false,
                        role: true,
                        profile_photo: true,
                        phone_number: true,
                        isFirstTimeLogin: false,
                        isActive: true
                    }
                },
                customer: {
                    select: {
                        email: true,
                        first_name: true,
                        last_name: true,
                        hashed_password: false,
                        role: true,
                        profile_photo: true,
                        phone_number: true,
                        isFirstTimeLogin: false,
                        isActive: true
                    }
                },
                technicians: {
                    select: {
                        technician: {
                            select: {
                                email: true,
                                first_name: true,
                                last_name: true,
                                hashed_password: false,
                                role: true,
                                profile_photo: true,
                                phone_number: true,
                                isFirstTimeLogin: false,
                                isActive: true
                            }
                        }
                    }
                }
            },
        });
    }

    static async getBookingsByEngineer(email: string) {
        // logger.info(`Get bookings by engineer service ${email}`);
        return await prisma.booking.findMany({
            where: { enginner_email: email },
            include: {
                services: true,
                vehicles: true,
                enginner: true,
                customer: true
            }
        });
    }

    static async getTechnicianBookingsByDay(email: string, date: Date) {
        // logger.info(`Get technician bookings by day service ${email} ${date}`);
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        return await prisma.booking.findMany({
            where: {
                technicians: {
                    some: { technician_email: email }
                },
                schedule_time: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            },
            include: {
                services: true,
                vehicles: true,
                enginner: true,
                customer: true
            }
        });
    }

    static async addBookingImages(bookingId: number, images: string[]) {
        // logger.info(`Add booking images service for booking ${bookingId}`);

        const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
        if (!booking) {
            throw new AppError("Booking not found", 404);
        }

        // Check if any image already exists in DB
        const existingImages = await prisma.bookingImage.findMany({
            where: {
                image: { in: images }
            }
        });

        if (existingImages.length > 0) {
            throw new AppError(`Some images already exist in the database: ${existingImages.map(img => img.image).join(', ')}`, 400);
        }

        const bookingImages = await prisma.bookingImage.createMany({
            data: images.map(image => ({
                booking_id: bookingId,
                image: image
            }))
        });

        return bookingImages;
    }

    static async getDashboardStats() {
        // logger.info(`Get dashboard stats service`);
        const today = new Date();
        const startOfDay = new Date(today.setHours(0, 0, 0, 0));
        const endOfDay = new Date(today.setHours(23, 59, 59, 999));

        const totalBookings = await prisma.booking.count({
            where: {
                created_at: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            }
        });
        const pendingBookings = await prisma.booking.count({
            where: {
                status: 'PENDING',
                created_at: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            }
        });
        const completedBookings = await prisma.booking.count({
            where: {
                status: 'COMPLETED',
                created_at: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            }
        });
        const cancelledBookings = await prisma.booking.count({
            where: {
                status: 'CANCELLED',
                created_at: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            }
        });
        const inProgressBookings = await prisma.booking.count({
            where: {
                status: 'IN_PROGRESS',
                created_at: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            }
        });

        const recentBookings = await prisma.booking.findMany({
            take: 5,
            orderBy: { created_at: 'desc' },
            where: {
                created_at: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            },
            select: {
                id: true,
                status: true,
                created_at: true,
                schedule_time: true,
                services: {
                    select: {
                        service: true
                    }
                },
                vehicles: {
                    select: {
                        vehicle: {
                            select: {
                                VIN: true,
                                brand: true,
                                model: true,
                                year: true,
                                registration_number: true,
                            }
                        }

                    }
                },
                enginner: {
                    select: {
                        first_name: true,
                        last_name: true,
                        email: true
                    }
                },
                customer: {
                    select: {
                        first_name: true,
                        last_name: true,
                        email: true
                    }
                },
                technicians: {
                    select: {
                        technician: {
                            select: {
                                first_name: true,
                                last_name: true,
                                email: true
                            }
                        }
                    }
                }
            }
        });

        return {
            stats: {
                total: totalBookings,
                pending: pendingBookings,
                completed: completedBookings,
                cancelled: cancelledBookings,
                in_progress: inProgressBookings
            },
            recent_bookings: recentBookings
        };
    }
}
