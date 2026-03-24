import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../../middleware/authMiddleware";
import logger from "../../utils/logger";

export const createInventoryValidator = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // logger.info(`Create Inventory Validator body ${JSON.stringify(req.body)}`);
    const { name, quantity, price } = req.body;
    if (!name || quantity === undefined || price === undefined) {
        return res.status(400).json({
            message: "Name, quantity, and price are required",
        });
    }

    if (typeof quantity !== 'number' || quantity < 0) {
        return res.status(400).json({
            message: "Quantity must be a positive number",
        });
    }

    if (typeof price !== 'number' || price < 0) {
        return res.status(400).json({
            message: "Price must be a positive number",
        });
    }

    next();
};

export const updateInventoryValidator = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // logger.info(`Update Inventory Validator body ${JSON.stringify(req.body)}`);
    const { name, quantity, price } = req.body;

    if (quantity !== undefined && (typeof quantity !== 'number' || quantity < 0)) {
        return res.status(400).json({
            message: "Quantity must be a positive number",
        });
    }

    if (price !== undefined && (typeof price !== 'number' || price < 0)) {
        return res.status(400).json({
            message: "Price must be a positive number",
        });
    }

    next();
};

export const joinServiceValidator = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // logger.info(`Join Service Validator body ${JSON.stringify(req.body)}`);
    const { inventoryId, serviceName, quantity } = req.body;

    if (!inventoryId || !serviceName || quantity === undefined) {
        return res.status(400).json({
            message: "Inventory ID, Service Name, and Quantity are required",
        });
    }

    if (typeof quantity !== 'number' || quantity <= 0) {
        return res.status(400).json({
            message: "Quantity must be a number greater than 0",
        });
    }

    next();
};
