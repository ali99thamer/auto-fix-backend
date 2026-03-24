import { ServiceType } from "../../generated/prisma/enums";
import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/errors";
import logger from "../../utils/logger";
import { deleteFileIfExists } from "../../utils/multer";


export class ServiceServices {
    static async createService(name: string, description: string, price: number, duration: number, image: string, type: ServiceType) {
        // logger.info("create service service file ");
        // check if service already exists
        const existingService = await prisma.service.findUnique({ where: { name } });

        if (existingService) {
            throw new AppError("Service already exists", 400);
        }
        const service = await prisma.service.create({
            data: {
                name,
                description,
                price: Number(price),
                duration: Number(duration),
                image,
                type
            }
        });

        // create service audit - assuming we don't have userEmail here for some reason, 
        // but if we did we should log CREATE like inventory. Skip for now to keep changes minimal,
        // or add it if `createService` starts accepting userEmail.
        return service;
    }

    static async updateService(oldName: string, name: string, data: Partial<ServiceType> & { name?: string, description?: string, price?: number, duration?: number, image?: string, type?: ServiceType }, userEmail: string) {
        // logger.info("update service service file ");
        // check if service exists
        console.log(name);
        const existingService = await prisma.service.findUnique({ where: { name: oldName } });
        if (!existingService) {
            throw new AppError("Service not found", 404);
        }

        // If a new image is provided, delete the old one
        if (data.image && existingService.image) {
            await deleteFileIfExists('uploads/services/' + existingService.image);
        }

        //update service
        const service = await prisma.service.update({
            where: { name: oldName },
            data: {
                ...(data as any),
                price: data.price ? Number(data.price) : undefined,
                duration: data.duration ? Number(data.duration) : undefined,
            }
        });
        // create service audit
        await prisma.serviceAudit.create({
            data: {
                action: "UPDATE",
                change_data: JSON.stringify(service),
                service: { connect: { name: service.name } },
                user: { connect: { email: userEmail } }
            }
        });
        return service;
    }

    static async deleteService(name: string, userEmail: string) {
        // logger.info("delete service service file " + name + " requested by " + userEmail);
        // check if service exists and is active
        const existingService = await prisma.service.findUnique({ where: { name } });
        if (!existingService) {
            throw new AppError("Service not found", 404);
        }
        if (!existingService.isActive) {
            throw new AppError("Service is already disabled", 400);
        }

        // Soft delete: set isActive to false instead of deleting
        const service = await prisma.service.update({
            where: { name },
            data: { isActive: false }
        });

        // Create audit log for soft delete
        await prisma.serviceAudit.create({
            data: {
                action: "SOFT_DELETE",
                change_data: JSON.stringify(service),
                service: { connect: { name: service.name } },
                user: { connect: { email: userEmail } }
            }
        });

        return service;
    }
    static async getAllServices(page: string, limit: string) {
        // logger.info("get all services service file");
        const services = await prisma.service.findMany({
            where: { isActive: true },
            skip: (Number(page) - 1) * Number(limit),
            take: Number(limit),
        });
        return services;
    }
    static async getServiceByName(name: string) {
        // logger.info("get service by name service file  " + name);
        const service = await prisma.service.findUnique({ where: { name } });
        if (!service || !service.isActive) {
            throw new AppError("Service not found", 404);
        }
        return service;
    }
    static async updateServiceImage(name: string, image: string, userEmail: string) {
        // logger.info("update service image service file " + name);
        // check if service exists
        const existingService = await prisma.service.findUnique({ where: { name } });
        if (!existingService) {
            throw new AppError("Service not found", 404);
        }
        //delete old image
        if (existingService.image) {
            deleteFileIfExists('uploads/services/' + existingService.image);
        }
        //update image
        const service = await prisma.service.update({
            where: { name },
            data: {
                image
            }
        });
        // create service audit
        await prisma.serviceAudit.create({
            data: {
                action: "UPDATE_IMAGE",
                change_data: JSON.stringify(service),
                service: { connect: { name: service.name } },
                user: { connect: { email: userEmail } }
            }
        });

        return service;
    }



    static async getDeactivatedServices(page: string, limit: string) {
        // logger.info("get deactivated services service file");
        const services = await prisma.service.findMany({
            where: { isActive: false },
            skip: (Number(page) - 1) * Number(limit),
            take: Number(limit),
        });
        return services;
    }

    static async reactivateService(name: string, userEmail: string) {
        // logger.info("reactivate service service file " + name);
        // check if service exists
        const existingService = await prisma.service.findUnique({ where: { name } });
        if (!existingService) {
            throw new AppError("Service not found", 404);
        }

        if (existingService.isActive) {
            throw new AppError("Service is already active", 400);
        }

        // Update service status
        const service = await prisma.service.update({
            where: { name },
            data: { isActive: true }
        });

        // Create audit log
        await prisma.serviceAudit.create({
            data: {
                action: "REACTIVATE",
                change_data: JSON.stringify(service),
                service: { connect: { name: service.name } },
                user: { connect: { email: userEmail } }
            }
        });

        return service;
    }

    static async getServiceAuditLogs(serviceName: string, page: string, limit: string) {
        const logs = await prisma.serviceAudit.findMany({
            where: { service_name: serviceName },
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

