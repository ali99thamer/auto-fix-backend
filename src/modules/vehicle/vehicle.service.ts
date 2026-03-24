import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/errors";
import logger from "../../utils/logger";

export class VehicleServices {
    static async addVehicle(email: string, data: any) {
        // logger.info("add vehicle service " + email);
        const existVehicle = await prisma.vehicle.findUnique({
            where: { VIN: data.VIN }
        });
        if (existVehicle) {
            throw new AppError("Vehicle already exists", 400);
        }
        const vehicle = await prisma.vehicle.create({
            data: {
                ...data,
                user: { connect: { email } }
            }
        });
        return vehicle;
    }

    static async getMyVehicles(email: string) {
        // logger.info("get my vehicles service " + email);
        const vehicles = await prisma.vehicle.findMany({
            where: { user_email: email },
            select: {
                VIN: true,
                brand: true,
                model: true,
                year: true,
                registration_number: true,
                user_email: false
            }
        });
        return vehicles;
    }

    static async updateVehicle(vin: string, email: string, data: any) {
        // logger.info("update vehicle service " + vin);
        const existVehicle = await prisma.vehicle.findUnique({
            where: { VIN: vin },
        });

        if (!existVehicle) {
            throw new AppError("Vehicle not found", 404);
        }

        if (existVehicle.user_email !== email) {
            throw new AppError("You are not authorized to update this vehicle", 403);
        }

        const vehicle = await prisma.vehicle.update({
            where: { VIN: vin },
            data: { ...data },
            select: {
                VIN: true,
                brand: true,
                model: true,
                year: true,
                registration_number: true,
                user_email: false
            }
        });
        return vehicle;
    }
}
