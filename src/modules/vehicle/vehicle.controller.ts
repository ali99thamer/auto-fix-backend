import { Response } from "express";
import { AuthenticatedRequest } from "../../middleware/authMiddleware";
import { VehicleServices } from "./vehicle.service";
import { AppError } from "../../utils/errors";
import logger from "../../utils/logger";

export async function addVehicle(req: AuthenticatedRequest, res: Response) {
    try {
        const email = req.user.email;
        // logger.info(`Add Vehicle Controller ${email}`);
        const vehicle = await VehicleServices.addVehicle(email, req.body);
        return res.status(201).json({
            message: "Vehicle added successfully",
            vehicle
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getMyVehicles(req: AuthenticatedRequest, res: Response) {
    try {
        const email = req.user.email;
        // logger.info(`Get My Vehicles Controller ${email}`);
        const vehicles = await VehicleServices.getMyVehicles(email);
        return res.status(200).json({
            message: "Vehicles fetched successfully",
            vehicles
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function updateVehicle(req: AuthenticatedRequest, res: Response) {
    try {
        const { vin } = req.params;
        const email = req.user.email;
        // logger.info(`Update Vehicle Controller ${vin}`);
        const vehicle = await VehicleServices.updateVehicle(vin as string, email, req.body);
        return res.status(200).json({
            message: "Vehicle updated successfully",
            vehicle
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}
