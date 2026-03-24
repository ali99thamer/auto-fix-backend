import { Router } from "express";
import { protect, restrictTo } from "../../middleware/authMiddleware";
import { createBooking, assignStaff, getMyBookings, getAllBookings, getBookingsByDate, getBookingsByEngineer, getTechnicianBookingsByDay, uploadBookingImages, getRecentBookings, getDashboardStats } from "./booking.controller";
import { validateCreateBooking, validateAssignStaff } from "./booking.validator";
import { uploadBookingImage as upload } from "../../utils/multer";

export const bookingRoutes = Router();

bookingRoutes.use(protect);

bookingRoutes.post("/", restrictTo("CUSTOMER"), validateCreateBooking, createBooking);
bookingRoutes.patch("/:id/assign", restrictTo("ADMIN", "MANAGER"), validateAssignStaff, assignStaff);

bookingRoutes.get("/my-bookings", restrictTo("CUSTOMER"), getMyBookings);
bookingRoutes.get("/recent-bookings", restrictTo("ADMIN"), getRecentBookings);
bookingRoutes.get("/dashboard-stats", restrictTo("ADMIN",), getDashboardStats);
bookingRoutes.get("/", restrictTo("ADMIN", "MANAGER"), getAllBookings);
bookingRoutes.get("/date/:date", restrictTo("ADMIN", "MANAGER"), getBookingsByDate);
bookingRoutes.get("/engineer/:email", restrictTo("ADMIN", "MANAGER", "ENGINEER"), getBookingsByEngineer);
bookingRoutes.get("/technician-bookings", restrictTo("ADMIN", "MANAGER", "TECHNICIAN"), getTechnicianBookingsByDay);

bookingRoutes.post("/:id/images", restrictTo("TECHNICIAN", "ADMIN", "MANAGER"), upload.any(), uploadBookingImages);



