import { NextFunction, Request, Response } from "express";

export const validateCreateBooking = (req: Request, res: Response, next: NextFunction) => {
    const { serviceNames, location, vehicle } = req.body;

    if (!serviceNames || !Array.isArray(serviceNames) || serviceNames.length === 0) {
        return res.status(400).json({ message: "serviceNames must be a non-empty array of strings" });
    }

    if (!location) {
        return res.status(400).json({ message: "location is required" });
    }

    if (!vehicle || !vehicle.VIN) {
        return res.status(400).json({ message: "vehicle object with VIN is required" });
    }

    // Payment validation
    const { paymentMethod, cardDetails } = req.body;
    if (!paymentMethod || !['CASH', 'CREDIT_CARD'].includes(paymentMethod)) {
        return res.status(400).json({ message: "paymentMethod must be either 'CASH' or 'CREDIT_CARD'" });
    }

    if (paymentMethod === 'CREDIT_CARD') {
        if (!cardDetails || !cardDetails.token || !cardDetails.last4digits) {
            return res.status(400).json({ message: "cardDetails (token, last4digits) are required for CREDIT_CARD payment" });
        }
    }

    next();
};

export const validateAssignStaff = (req: Request, res: Response, next: NextFunction) => {
    const { engineer_email, technician_emails, schedule_time } = req.body;

    if (!engineer_email) {
        return res.status(400).json({ message: "engineer_email is required" });
    }

    if (!technician_emails || !Array.isArray(technician_emails)) {
        return res.status(400).json({ message: "technician_emails must be an array of emails" });
    }

    if (!schedule_time) {
        return res.status(400).json({ message: "schedule_time is required" });
    }

    next();
};
