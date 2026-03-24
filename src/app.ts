import express from "express";

export const app = express();
import cors from "cors";
import { authRoutes } from "./modules/auth/auth.routes";
import { errorHandler } from "./middleware/errorMiddleware";
import { requestLogger } from "./middleware/loggerMiddleware";
import { serviceRoutes } from "./modules/services/service.routes";
import { userRoutes } from "./modules/user/user.routes";
import { vehicleRoutes } from "./modules/vehicle/vehicle.routes";
import { bookingRoutes } from "./modules/booking/booking.routes";
import { paymentRoutes } from "./modules/payment/payment.routes";
import { inventoryRoutes } from "./modules/inventory/inventory.routes";
import path from "path";

import { fileRoutes } from "./modules/shared/file.routes";


app.use(cors({
    origin: "*", // أو حدد رابط الفرونت إند الخاص بك
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger middleware (only logs in development)
app.use(requestLogger);
// app.use(
//     "/uploads",
//     express.static(path.resolve(__dirname, "../../uploads"))
// );

app.use("/api/files", fileRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/users", userRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/inventory", inventoryRoutes);

// 404 handler
app.use((req, res) => res.status(404).json({ message: "Not Found" }));
app.use(errorHandler);
