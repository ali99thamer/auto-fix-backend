import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/errors";
import logger from "../../utils/logger";

export class PaymentServices {

    static async getAllPayments(page: number, limit: number) {
        // logger.info(`Get all payments service page ${page} limit ${limit}`);
        const skip = (page - 1) * limit;
        return await prisma.payment.findMany({
            skip,
            take: limit,
            include: {
                booking: {
                    include: {
                        customer: true
                    }
                },
                creditCard: true,
                cashDetails: true
            },
            orderBy: { created_at: 'desc' }
        });
    }

    static async getPaymentById(paymentId: string) {
        // logger.info(`Get payment by id service ${paymentId}`);
        const payment = await prisma.payment.findUnique({
            where: { payment_id: paymentId },
            include: {
                booking: {
                    include: {
                        customer: true
                    }
                },
                creditCard: true,
                cashDetails: true
            }
        });

        if (!payment) {
            throw new AppError("Payment not found", 404);
        }
        return payment;
    }

    static async getPaymentByBookingId(bookingId: number) {
        // logger.info(`Get payment by booking id service ${bookingId}`);
        const payment = await prisma.payment.findUnique({
            where: { booking_id: bookingId },
            include: {
                booking: {
                    include: {
                        customer: true
                    }
                },
                creditCard: true,
                cashDetails: true
            }
        });

        if (!payment) {
            throw new AppError("Payment not found for this booking", 404);
        }
        return payment;
    }

    static async getPaymentsByDate(date: Date) {
        // logger.info(`Get payments by date service ${date}`);
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        return await prisma.payment.findMany({
            where: {
                created_at: {
                    gte: startOfDay,
                    lte: endOfDay
                }
            },
            include: {
                booking: {
                    include: {
                        customer: true
                    }
                },
                creditCard: true,
                cashDetails: true
            }
        });
    }

    static async getMyPayments(email: string) {
        // logger.info(`Get my payments service for ${email}`);
        return await prisma.payment.findMany({
            where: {
                booking: {
                    customer_email: email
                }
            },
            include: {
                booking: true,
                creditCard: true,
                cashDetails: true
            },
            orderBy: { created_at: 'desc' }
        });
    }
}
