import { Router } from "express";
import { protect, restrictTo } from "../../middleware/authMiddleware";
import { addVehicle, getMyVehicles, updateVehicle } from "./vehicle.controller";
import { validateVehicle } from "./vehicle.validator";

export const vehicleRoutes = Router();

vehicleRoutes.use(protect);

vehicleRoutes.post("/", restrictTo("CUSTOMER"), validateVehicle, addVehicle);
vehicleRoutes.get("/", getMyVehicles);
vehicleRoutes.put("/:vin", restrictTo("CUSTOMER"), updateVehicle);
