import { NextFunction, Request, Response } from "express";
import logger from "../../utils/logger";

export const validateUpdateUser = (req: Request, res: Response, next: NextFunction) => {
    // logger.info(`Update User Validator body ${JSON.stringify(req.body)}`);
    // Add validation logic here if needed. 
    // For now we allow partial updates and assume controller handles type safety via Prisma mostly, 
    // but explicit validation is better.
    // Example: check if fields are valid strings/types if present.
    // Assuming partial update is allowed.
    console.log(`Update User Validator body ${JSON.stringify(req.body)}`);
    const { first_name, last_name, phone_number } = req.body;
    if (!first_name && !last_name && !phone_number) {
        return res.status(400).json({ message: "All field is required" });
    }

    // Simple check: if fields exist, they should be strings
    if (first_name && typeof first_name !== 'string') {
        return res.status(400).json({ message: "first_name must be a string" });
    }
    if (last_name && typeof last_name !== 'string') {
        return res.status(400).json({ message: "last_name must be a string" });
    }
    if (phone_number && typeof phone_number !== 'string') {
        return res.status(400).json({ message: "phone_number must be a string" });
    }

    next();
}
