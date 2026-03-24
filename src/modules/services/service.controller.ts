import { AuthenticatedRequest } from "../../middleware/authMiddleware";
import { NextFunction, Response } from "express";
import { AppError } from "../../utils/errors";
import logger from "../../utils/logger";
import { ServiceServices } from "./service.service";
import { deleteFileIfExists } from "../../utils/multer";


export async function createService(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.warn(`Create Service Controller body ${JSON.stringify(req.body)}`);
        const { name, description, price, duration, type } = req.body;
        const image = req.file?.filename;
        if (!image) {
            throw new AppError("Image is required", 400);
        }
        const service = await ServiceServices.createService(name, description, price, duration, image, type);
        return res.status(201).json({
            message: "Service created successfully",
            service
        })
    } catch (error: any) {
        // if error accord delete file uplodaded
        if (req.file) {
            deleteFileIfExists(req.file.path);
        }
        // if the error is AppError return status with message
        if (error instanceof AppError) {
            // logger.error(`Create Service Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        // if the error is not AppError return status 500 with message
        console.error("Create Service Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}

export async function updateService(req: AuthenticatedRequest, res: Response) {
    console.log(req.body);
    try {
        // logger.warn(`Update Service Controller body ${JSON.stringify(req.body)}`);
        const { oldName, name, description, price, duration, type } = req.body;
        const image = req.file?.filename;

        // Build update data object - only include image if provided
        const updateData: any = {
            name,
            description,
            price,
            duration,
            type
        };

        // Only add image to update data if a new file was uploaded
        if (image) {
            updateData.image = image;
        }

        const service = await ServiceServices.updateService(oldName, name, updateData, req.user.email);
        return res.status(200).json({
            message: "Service updated successfully",
            service
        })
    } catch (error: any) {
        // if error accord delete file uplodaded
        if (req.file) {
            deleteFileIfExists(req.file.path);
        }
        // if the error is AppError return status with message
        if (error instanceof AppError) {
            // logger.error(`Update Service Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        // if the error is not AppError return status 500 with message
        console.error("Update Service Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}

export async function deleteService(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Delete Service Controller params ${JSON.stringify(req.params)}`);
        const { name } = req.params;
        if (!name) {
            throw new AppError("Service name is required", 400);
        }
        const service = await ServiceServices.deleteService(name as string, req.user.email);
        return res.status(200).json({
            message: "Service deleted successfully",
            service
        })
    } catch (error: any) {
        // if the error is AppError return status with message
        if (error instanceof AppError) {
            // logger.error(`Delete Service Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        // if the error is not AppError return status 500 with message
        console.error("Delete Service Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}

export async function getAllServices(req: AuthenticatedRequest, res: Response) {
    console.log("Get All Services Controller");
    try {
        // logger.info(`Get All Services Controller`);
        const { page = 1, limit = 10 } = req.query;
        const services = await ServiceServices.getAllServices(page as string, limit as string);
        return res.status(200).json({
            message: "Services fetched successfully",
            services
        })
    } catch (error: any) {
        // if the error is AppError return status with message
        if (error instanceof AppError) {
            // logger.error(`Get All Services Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        // if the error is not AppError return status 500 with message
        console.error("Get All Services Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}

export async function getServiceByName(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Get Service By Name Controller params ${JSON.stringify(req.params)}`);
        const { name } = req.params;
        if (!name) {
            throw new AppError("Service name is required", 400);
        }
        const service = await ServiceServices.getServiceByName(name as string);
        return res.status(200).json({
            message: "Service fetched successfully",
            service
        })
    } catch (error: any) {
        // if the error is AppError return status with message
        if (error instanceof AppError) {
            // logger.error(`Get Service By Name Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        // if the error is not AppError return status 500 with message
        console.error("Get Service By Name Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}

export async function updateServiceImage(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Update Service Image Controller params ${JSON.stringify(req.params)}`);
        const { name } = req.params;
        const image = req.file?.filename;
        if (!image) {
            throw new AppError("Image is required", 400);
        }
        const service = await ServiceServices.updateServiceImage(name as string, image as string, req.user.email);
        return res.status(200).json({
            message: "Service image updated successfully",
            service
        })
    } catch (error: any) {
        // if error accord delete file uplodaded
        if (req.file) {
            deleteFileIfExists(req.file.path);
        }
        // if the error is AppError return status with message
        if (error instanceof AppError) {
            // logger.error(`Update Service Image Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        // if the error is not AppError return status 500 with message
        console.error("Update Service Image Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}


export async function getDeactivatedServices(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info("Get Deactivated Services Controller");
        const { page = 1, limit = 10 } = req.query;
        const services = await ServiceServices.getDeactivatedServices(page as string, limit as string);
        return res.status(200).json({
            message: "Deactivated services fetched successfully",
            services
        })
    } catch (error: any) {
        // if the error is AppError return status with message
        if (error instanceof AppError) {
            // logger.error(`Get Deactivated Services Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        // if the error is not AppError return status 500 with message
        console.error("Get Deactivated Services Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}

export async function reactivateService(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Reactivate Service Controller params ${JSON.stringify(req.params)}`);
        const { name } = req.params;

        if (!name) {
            throw new AppError("Service name is required", 400);
        }

        const service = await ServiceServices.reactivateService(name as string, req.user.email);
        return res.status(200).json({
            message: "Service reactivated successfully",
            service
        })
    } catch (error: any) {
        // if the error is AppError return status with message
        if (error instanceof AppError) {
            // logger.error(`Reactivate Service Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        // if the error is not AppError return status 500 with message
        console.error("Reactivate Service Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}

export async function getServiceAuditLogs(req: AuthenticatedRequest, res: Response) {
    try {
        const { name } = req.params;
        const { page = "1", limit = "10" } = req.query;

        if (!name) {
            throw new AppError("Service string is required", 400);
        }

        const logs = await ServiceServices.getServiceAuditLogs(name as string, page as string, limit as string);

        return res.status(200).json({
            message: "Audit logs fetched successfully",
            logs
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        console.error("Get Service Audit Logs Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}
