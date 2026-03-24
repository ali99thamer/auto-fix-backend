import { ServiceType } from "../../generated/prisma/enums";
import { AuthenticatedRequest } from "../../middleware/authMiddleware";
import { NextFunction, Response } from "express";
import logger from "../../utils/logger";
import { deleteFileIfExists } from "../../utils/multer";


export const createServiceValidator = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // logger.info(`Create Service Validator body ${JSON.stringify(req.body)}`);
    const { name, description, price, duration, type } = req.body;
    if (!name || !description || !price || !duration || !type) {
        // if error accord delete file uplodaded
        if (req.file) {
            deleteFileIfExists(req.file.path);
        }
        return res.status(400).json({
            message: "All fields are required",
        })
    }
    if (!Object.values(ServiceType).includes(type)) {
        // if error accord delete file uplodaded
        if (req.file) {
            deleteFileIfExists(req.file.path);
        }
        return res.status(400).json({
            message: "Invalid type",
        })
    }
    next();
}

export const updateServiceValidator = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // logger.info(`Update Service Validator body ${JSON.stringify(req.body)}`);
    const { oldName, name, description, price, duration, type } = req.body;
    if (!oldName || !name || !description || !price || !duration || !type) {
        // if error accord delete file uplodaded
        if (req.file) {
            deleteFileIfExists(req.file.path);
        }
        return res.status(400).json({
            message: "All fields are required",
        })
    }
    if (!Object.values(ServiceType).includes(type)) {
        // if error accord delete file uplodaded
        if (req.file) {
            deleteFileIfExists(req.file.path);
        }
        return res.status(400).json({
            message: "Invalid type",
        })
    }
    next();
}