import { AuthenticatedRequest } from "../../middleware/authMiddleware";
import { Response } from "express";
import { AppError } from "../../utils/errors";
import logger from "../../utils/logger";
import { InventoryService } from "./inventory.service";

export async function createInventory(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Create Inventory Controller body ${JSON.stringify(req.body)}`);
        const { name, quantity, price } = req.body;
        if (!name || quantity === undefined || price === undefined) {
            throw new AppError("Name, quantity, and price are required", 400);
        }
        const inventory = await InventoryService.createInventory(name, quantity, price, req.user.email);
        return res.status(201).json({
            message: "Inventory created successfully",
            inventory
        })
    } catch (error: any) {
        if (error instanceof AppError) {
            // logger.error(`Create Inventory Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        console.error("Create Inventory Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}

export async function getAllInventory(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Get All Inventory Controller`);
        const { page = "1", limit = "10" } = req.query;
        console.log("page", page);
        console.log("limit", limit);
        const inventory = await InventoryService.getAllInventory(page as string, limit as string);
        return res.status(200).json({
            message: "Inventory fetched successfully",
            inventory
        })
    } catch (error: any) {
        if (error instanceof AppError) {
            // logger.error(`Get All Inventory Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        console.error("Get All Inventory Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}

export async function getInventoryById(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Get Inventory By Id Controller params ${JSON.stringify(req.params)}`);
        const { id } = req.params;
        if (!id) {
            throw new AppError("Inventory ID is required", 400);
        }
        const inventory = await InventoryService.getInventoryById(id as string);
        return res.status(200).json({
            message: "Inventory fetched successfully",
            inventory
        })
    } catch (error: any) {
        if (error instanceof AppError) {
            // logger.error(`Get Inventory By Id Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        console.error("Get Inventory By Id Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}

export async function updateInventory(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Update Inventory Controller body ${JSON.stringify(req.body)}`);
        const { id } = req.params;
        const data = req.body;
        if (!id) {
            throw new AppError("Inventory ID is required", 400);
        }
        const inventory = await InventoryService.updateInventory(id as string, data, req.user.email);
        return res.status(200).json({
            message: "Inventory updated successfully",
            inventory
        })
    } catch (error: any) {
        if (error instanceof AppError) {
            // logger.error(`Update Inventory Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        console.error("Update Inventory Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}

export async function deleteInventory(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Delete Inventory Controller params ${JSON.stringify(req.params)}`);
        const { id } = req.params;
        if (!id) {
            throw new AppError("Inventory ID is required", 400);
        }
        const inventory = await InventoryService.deleteInventory(id as string, req.user.email);
        return res.status(200).json({
            message: "Inventory deleted successfully",
            inventory
        })
    } catch (error: any) {
        if (error instanceof AppError) {
            // logger.error(`Delete Inventory Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        console.error("Delete Inventory Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}

export async function reactivateInventory(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Reactivate Inventory Controller params ${JSON.stringify(req.params)}`);
        const { id } = req.params;
        if (!id) {
            throw new AppError("Inventory ID is required", 400);
        }
        const inventory = await InventoryService.reactivateInventory(id as string, req.user.email);
        return res.status(200).json({
            message: "Inventory reactivated successfully",
            inventory
        })
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        console.error("Reactivate Inventory Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}

export async function joinService(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Join Service Controller body ${JSON.stringify(req.body)}`);
        const { inventoryId, serviceName, quantity } = req.body;
        if (!inventoryId || !serviceName || quantity === undefined) {
            throw new AppError("Inventory ID, Service Name, and Quantity are required", 400);
        }
        const serviceInventory = await InventoryService.joinService(inventoryId, serviceName, quantity);
        return res.status(200).json({
            message: "Inventory joined with service successfully",
            serviceInventory
        })
    } catch (error: any) {
        if (error instanceof AppError) {
            // logger.error(`Join Service Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        console.error("Join Service Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}

export async function getInventoryAuditLogs(req: AuthenticatedRequest, res: Response) {
    try {
        const { id } = req.params;
        const { page = "1", limit = "10" } = req.query;

        if (!id) {
            throw new AppError("Inventory ID is required", 400);
        }

        const logs = await InventoryService.getInventoryAuditLogs(id as string, page as string, limit as string);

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
        console.error("Get Inventory Audit Logs Error:", error);
        return res.status(500).json({
            message: "حدث خطأ داخلي في الخادم. الرجاء المحاولة لاحقاً.",
        })
    }
}
