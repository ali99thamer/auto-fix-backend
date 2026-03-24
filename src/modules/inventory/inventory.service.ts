import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/errors";
import logger from "../../utils/logger";

export class InventoryService {
    static async createInventory(name: string, quantity: number, price: number, userEmail: string) {
        // logger.info("create inventory service file");

        const existingInventory = await prisma.inventory.findFirst({
            where: { name }
        });

        if (existingInventory) {
            throw new AppError("Inventory with this name already exists", 409);
        }

        const inventory = await prisma.inventory.create({
            data: {
                name,
                quantity: Number(quantity),
                price: Number(price)
            }
        });

        await prisma.inventoryAudit.create({
            data: {
                action: "CREATE",
                change_data: JSON.stringify(inventory),
                inventory: { connect: { id: inventory.id } },
                user: { connect: { email: userEmail } }
            }
        });

        return inventory;
    }

    static async getAllInventory(page: string, limit: string) {
        // logger.info("get all inventory service file");
        const inventory = await prisma.inventory.findMany({
            where: { isActive: true },
            skip: (Number(page) - 1) * Number(limit),
            take: Number(limit),
        });
        return inventory;
    }

    static async getInventoryById(id: string) {
        // logger.info("get inventory by id service file " + id);
        const inventory = await prisma.inventory.findUnique({ where: { id } });
        if (!inventory) {
            throw new AppError("Inventory not found", 404);
        }
        return inventory;
    }

    static async updateInventory(id: string, data: { name?: string, quantity?: number, price?: number }, userEmail: string) {
        // logger.info("update inventory service file " + id);
        const existingInventory = await prisma.inventory.findUnique({ where: { id } });
        if (!existingInventory) {
            throw new AppError("Inventory not found", 404);
        }

        if (data.name) {
            const duplicate = await prisma.inventory.findFirst({ where: { name: data.name } });
            // If a duplicate is found and it's NOT the current inventory item
            if (duplicate && duplicate.id !== id) {
                throw new AppError("Inventory with this name already exists", 409);
            }
        }

        const inventory = await prisma.inventory.update({
            where: { id },
            data: {
                ...data,
                quantity: data.quantity ? Number(data.quantity) : undefined,
                price: data.price ? Number(data.price) : undefined
            }
        });

        await prisma.inventoryAudit.create({
            data: {
                action: "UPDATE",
                change_data: JSON.stringify(inventory),
                inventory: { connect: { id: inventory.id } },
                user: { connect: { email: userEmail } }
            }
        });

        return inventory;
    }

    static async deleteInventory(id: string, userEmail: string) {
        // logger.info("delete inventory service file " + id);
        const existingInventory = await prisma.inventory.findUnique({ where: { id } });
        if (!existingInventory) {
            throw new AppError("Inventory not found", 404);
        }

        const inventory = await prisma.inventory.update({
            where: { id },
            data: { isActive: false }
        });

        await prisma.inventoryAudit.create({
            data: {
                action: "DELETE (SOFT)",
                change_data: JSON.stringify(inventory),
                inventory: { connect: { id: inventory.id } },
                user: { connect: { email: userEmail } }
            }
        });

        return inventory;
    }

    static async reactivateInventory(id: string, userEmail: string) {
        // logger.info("reactivate inventory service file " + id);
        const existingInventory = await prisma.inventory.findUnique({ where: { id } });
        if (!existingInventory) {
            throw new AppError("Inventory not found", 404);
        }

        if (existingInventory.isActive) {
            throw new AppError("Inventory is already active", 400);
        }

        const inventory = await prisma.inventory.update({
            where: { id },
            data: { isActive: true }
        });

        await prisma.inventoryAudit.create({
            data: {
                action: "REACTIVATE",
                change_data: JSON.stringify(inventory),
                inventory: { connect: { id: inventory.id } },
                user: { connect: { email: userEmail } }
            }
        });

        return inventory;
    }

    static async joinService(inventoryId: string, serviceName: string, quantity: number) {
        // logger.info(`join service inventory: ${inventoryId} to service: ${serviceName}`);

        const inventory = await prisma.inventory.findUnique({ where: { id: inventoryId } });
        if (!inventory) {
            throw new AppError("Inventory not found", 404);
        }

        const service = await prisma.service.findUnique({ where: { name: serviceName } });
        if (!service) {
            throw new AppError("Service not found", 404);
        }

        const serviceInventory = await prisma.serviceInventory.upsert({
            where: {
                service_name_inventory_id: {
                    service_name: serviceName,
                    inventory_id: inventoryId
                }
            },
            update: {
                quantity: Number(quantity)
            },
            create: {
                service_name: serviceName,
                inventory_id: inventoryId,
                quantity: Number(quantity)
            }
        });

        return serviceInventory;
    }

    static async getInventoryAuditLogs(inventoryId: string, page: string, limit: string) {
        const logs = await prisma.inventoryAudit.findMany({
            where: { inventory_id: inventoryId },
            skip: (Number(page) - 1) * Number(limit),
            take: Number(limit),
            orderBy: { created_at: "desc" },
            include: { user: { select: { email: true, first_name: true, last_name: true, role: true } } }
        });

        // Parse change_data from string to JSON
        return logs.map((log: any) => ({
            ...log,
            change_data: log.change_data ? JSON.parse(log.change_data) : null
        }));
    }
}
