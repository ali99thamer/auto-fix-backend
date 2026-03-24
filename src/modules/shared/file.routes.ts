import { Router } from "express";
import { getBookingImage, getImage } from "./file.controller";
import { protect } from "../../middleware/authMiddleware";

export const fileRoutes = Router();
fileRoutes.use(protect);
fileRoutes.get("/image/bookings/:bookingId/:filename", getBookingImage);
fileRoutes.get("/image/:folder/:filename", getImage);