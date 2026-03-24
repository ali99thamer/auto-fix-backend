import { Response } from "express";
import { AuthenticatedRequest } from "../../middleware/authMiddleware";
import { AppError } from "../../utils/errors";
import logger from "../../utils/logger";
import { PaymentServices } from "./payment.service";
import { prisma } from "../../config/prisma";

export async function getAllPayments(req: AuthenticatedRequest, res: Response) {
    try {
        const { page = "1", limit = "10" } = req.query;
        // logger.info(`Get All Payments Controller page ${page} limit ${limit}`);
        const payments = await PaymentServices.getAllPayments(Number(page as string), Number(limit as string));
        return res.status(200).json({
            message: "Payments fetched successfully",
            payments
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getPaymentById(req: AuthenticatedRequest, res: Response) {
    try {
        const { id } = req.params;
        // logger.info(`Get Payment By Id Controller ${id}`);
        // If not admin/manager, we should check ownership, but that logic is complex (needs booking look up).
        // For simplicity, if not admin/manager, we can rely on services to throw or restrict here.
        // But better: restrict route to admin/manager or handle ownership.
        // Let's implement ownership check here if user is CUSTOMER.

        const payment = await PaymentServices.getPaymentById(id as string);

        if (req.user.role === 'CUSTOMER') {
            if (payment.booking?.customer_email !== req.user.email) {
                return res.status(403).json({ message: "You are not authorized to view this payment" });
            }
        }

        return res.status(200).json({
            message: "Payment fetched successfully",
            payment
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getPaymentByBookingId(req: AuthenticatedRequest, res: Response) {
    try {
        const { bookingId } = req.params;
        // logger.info(`Get Payment By Booking Id Controller ${bookingId}`);
        const payment = await PaymentServices.getPaymentByBookingId(Number(bookingId));

        if (req.user.role === 'CUSTOMER') {
            if (payment.booking?.customer_email !== req.user.email) {
                return res.status(403).json({ message: "You are not authorized to view this payment" });
            }
        }

        return res.status(200).json({
            message: "Payment fetched successfully",
            payment
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getPaymentsByDate(req: AuthenticatedRequest, res: Response) {
    try {
        const { date } = req.params;
        // logger.info(`Get Payments By Date Controller ${date}`);
        const payments = await PaymentServices.getPaymentsByDate(new Date(date as string));
        return res.status(200).json({
            message: "Payments fetched successfully",
            payments
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getMyPayments(req: AuthenticatedRequest, res: Response) {
    try {
        const email = req.user.email;
        // logger.info(`Get My Payments Controller ${email}`);
        const payments = await PaymentServices.getMyPayments(email);
        return res.status(200).json({
            message: "Payments fetched successfully",
            payments
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}
