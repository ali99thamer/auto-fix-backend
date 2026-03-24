import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../../middleware/authMiddleware";
import logger from "../../utils/logger";

export const getPaymentByIdValidator = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // logger.info(`Get Payment By Id Validator params ${JSON.stringify(req.params)}`);
    const { id } = req.params;
    if (!id) {
        return res.status(400).json({ message: "Payment ID is required" });
    }
    next();
};

export const getPaymentByBookingIdValidator = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // logger.info(`Get Payment By Booking Id Validator params ${JSON.stringify(req.params)}`);
    const { bookingId } = req.params;
    if (!bookingId || isNaN(Number(bookingId))) {
        return res.status(400).json({ message: "Valid Booking ID is required" });
    }
    next();
};

export const getPaymentsByDateValidator = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // logger.info(`Get Payments By Date Validator params ${JSON.stringify(req.params)}`);
    const { date } = req.params;
    if (!date || isNaN(Date.parse(date as string))) {
        return res.status(400).json({ message: "Valid date is required" });
    }
    next();
};

export const getAllPaymentsValidator = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // logger.info(`Get All Payments Validator query ${JSON.stringify(req.query)}`);
    const { page, limit } = req.query;
    if (page && isNaN(Number(page))) {
        return res.status(400).json({ message: "Page must be a number" });
    }
    if (limit && isNaN(Number(limit))) {
        return res.status(400).json({ message: "Limit must be a number" });
    }
    next();
};
