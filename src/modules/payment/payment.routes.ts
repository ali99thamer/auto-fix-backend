import { Router } from "express";
import { protect, restrictTo } from "../../middleware/authMiddleware";
import { getAllPayments, getMyPayments, getPaymentByBookingId, getPaymentById, getPaymentsByDate } from "./payment.controller";
import {
    getAllPaymentsValidator,
    getPaymentByBookingIdValidator,
    getPaymentByIdValidator,
    getPaymentsByDateValidator
} from "./payment.validator";

export const paymentRoutes = Router();

paymentRoutes.use(protect); // All routes require authentication

paymentRoutes.get("/", restrictTo("ADMIN", "MANAGER"), getAllPaymentsValidator, getAllPayments);
paymentRoutes.get("/my-payments", restrictTo("CUSTOMER"), getMyPayments);
paymentRoutes.get("/booking/:bookingId", restrictTo("ADMIN", "MANAGER", "CUSTOMER"), getPaymentByBookingIdValidator, getPaymentByBookingId);
paymentRoutes.get("/date/:date", restrictTo("ADMIN", "MANAGER"), getPaymentsByDateValidator, getPaymentsByDate);
paymentRoutes.get("/:id", restrictTo("ADMIN", "MANAGER", "CUSTOMER"), getPaymentByIdValidator, getPaymentById);
