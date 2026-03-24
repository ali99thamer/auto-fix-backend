import { NextFunction, Request, Response } from "express";

export const validateVehicle = (req: Request, res: Response, next: NextFunction) => {
    const { VIN, brand, model, year, registration_number } = req.body;

    if (!VIN || !brand || !model || !year || !registration_number) {
        return res.status(400).json({ message: "All fields are required (VIN, brand, model, year, registration_number)" });
    }

    if (typeof year !== 'number') {
        return res.status(400).json({ message: "Year must be a number" });
    }

    next();
};
