import { AuthenticatedRequest } from "../../middleware/authMiddleware";
import { Response } from "express";
import { AppError } from "../../utils/errors";
import logger from "../../utils/logger";
import { UserServices } from "./user.service";
import { deleteFileIfExists } from "../../utils/multer";
import { UserRole } from "../../generated/prisma/enums";

export async function getAllUsers(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Get All Users Controller`);
        const { page, limit } = req.query;
        console.log(page, limit);
        const users = await UserServices.getAllUsers(page as string, limit as string);
        return res.status(200).json({
            message: "Users fetched successfully",
            users
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            // logger.error(`Get All Users Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({ message: error.message });
        }
        // logger.error(`Get All Users Error ${JSON.stringify(error)}`);
        return res.status(500).json({ message: error.message });
    }
}

export async function getUser(req: AuthenticatedRequest, res: Response) {
    try {
        const { email } = req.params;
        // logger.info(`Get User Controller ${email}`);
        const user = await UserServices.getUserByEmail(email as string);
        return res.status(200).json({
            message: "User fetched successfully",
            user
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getProfile(req: AuthenticatedRequest, res: Response) {
    try {
        const email = req.user.email;
        // logger.info(`Get Profile Controller ${email}`);
        const user = await UserServices.getUserByEmail(email);
        return res.status(200).json({
            message: "Profile fetched successfully",
            user
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function updateUser(req: AuthenticatedRequest, res: Response) {
    try {
        const email = req.user.email;
        // logger.warn(`Update User Controller body ${JSON.stringify(req.body)}`);
        const user = await UserServices.updateUser(email, req.body);
        return res.status(200).json({
            message: "User updated successfully",
            user
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function deleteUser(req: AuthenticatedRequest, res: Response) {
    try {
        const { email } = req.params;
        // logger.warn(`Delete User Controller ${email}`);
        const user = await UserServices.deleteUser(email as string);
        return res.status(200).json({
            message: "User deleted successfully",
            user
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function updateProfilePhoto(req: AuthenticatedRequest, res: Response) {
    try {
        const email = req.user.email;
        const photo = req.file?.filename;
        if (!photo) {
            throw new AppError("Photo is required", 400);
        }
        // logger.info(`Update Profile Photo Controller ${email}`);
        const user = await UserServices.updateProfilePhoto(email, photo);
        return res.status(200).json({
            message: "Profile photo updated successfully",
            user
        });
    } catch (error: any) {
        if (req.file) {
            deleteFileIfExists(req.file.path);
        }
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getAllTechnicians(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Get All Technicians Controller`);
        const technicians = await UserServices.getAllTechnicians();
        return res.status(200).json({
            message: "Technicians fetched successfully",
            technicians
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getAllCustomers(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Get All Customers Controller`);
        const customers = await UserServices.getAllCustomers();
        return res.status(200).json({
            message: "Customers fetched successfully",
            customers
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getAllEngineers(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Get All Engineers Controller`);
        const engineers = await UserServices.getAllEngineers();
        return res.status(200).json({
            message: "Engineers fetched successfully",
            engineers
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function reactivateUser(req: AuthenticatedRequest, res: Response) {
    try {
        const { email } = req.params;
        // logger.warn(`Reactivate User Controller ${email}`);
        const user = await UserServices.reactivateUser(email as string);
        return res.status(200).json({
            message: "User reactivated successfully",
            user
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}
