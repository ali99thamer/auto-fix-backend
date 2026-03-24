import { Response } from "express";
import path from "path";
import { AuthenticatedRequest } from "../../middleware/authMiddleware";
import { BookingServices } from "./booking.service";
import { AppError } from "../../utils/errors";
import logger from "../../utils/logger";
import { deleteFileIfExists, deleteFolderIfEmpty } from "../../utils/multer";

export async function createBooking(req: AuthenticatedRequest, res: Response) {
    try {
        const email = req.user.email;
        const { serviceNames, location, vehicle, paymentMethod, cardDetails } = req.body;
        // logger.info(`Create Booking Controller ${email}`);

        const booking = await BookingServices.createBooking(email, serviceNames, location, vehicle, { method: paymentMethod, cardDetails });

        return res.status(201).json({
            message: "Booking created successfully",
            booking
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function assignStaff(req: AuthenticatedRequest, res: Response) {
    try {
        const { id } = req.params;
        const { engineer_email, technician_emails, schedule_time } = req.body;
        // logger.info(`Assign Staff Controller ${id}`);

        const result = await BookingServices.assignStaff(
            Number(id),
            engineer_email,
            technician_emails,
            new Date(schedule_time)
        );

        return res.status(200).json(result);
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getMyBookings(req: AuthenticatedRequest, res: Response) {
    try {
        const email = req.user.email;
        // logger.info(`Get My Bookings Controller ${email}`);
        const bookings = await BookingServices.getMyBookings(email);
        return res.status(200).json({
            message: "Bookings fetched successfully",
            bookings
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getRecentBookings(req: AuthenticatedRequest, res: Response) {
    try {
        const email = req.user.email;
        const { limit } = req.query;
        // logger.info(`Get Recent Bookings Controller ${email} limit ${limit}`);
        const bookings = await BookingServices.getRecentBookings(email, limit ? Number(limit) : 3);
        return res.status(200).json({
            message: "Recent bookings fetched successfully",
            bookings
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getAllBookings(req: AuthenticatedRequest, res: Response) {
    try {
        const { page = "1", limit = "10" } = req.query;
        // logger.info(`Get All Bookings Controller page ${page} limit ${limit}`);
        const bookings = await BookingServices.getAllBookings(Number(page as string), Number(limit as string));
        return res.status(200).json({
            message: "Bookings fetched successfully",
            bookings
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getBookingsByDate(req: AuthenticatedRequest, res: Response) {
    try {
        const { date } = req.params;

        // logger.info(`Get Bookings By Date Controller ${date}`);
        const stringDate = date as string;

        const bookings = await BookingServices.getBookingsByDate(new Date(stringDate.replace(/-/g, '/')));
        return res.status(200).json({
            message: "Bookings fetched successfully",
            bookings
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getBookingsByEngineer(req: AuthenticatedRequest, res: Response) {
    try {
        const { email } = req.params;
        // logger.info(`Get Bookings By Engineer Controller ${email}`);
        const bookings = await BookingServices.getBookingsByEngineer(email as string);
        return res.status(200).json({
            message: "Bookings fetched successfully",
            bookings
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getTechnicianBookingsByDay(req: AuthenticatedRequest, res: Response) {
    try {
        const { email, date } = req.query;
        if (!email || !date) {
            throw new AppError("Email and date are required", 400);
        }
        // logger.info(`Get Technician Bookings By Day Controller ${email} ${date}`);
        const bookings = await BookingServices.getTechnicianBookingsByDay(email as string, new Date(date as string));
        return res.status(200).json({
            message: "Bookings fetched successfully",
            bookings
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function uploadBookingImages(req: AuthenticatedRequest, res: Response) {
    try {
        const { id } = req.params;
        const files = req.files as Express.Multer.File[];
        // logger.info(`Upload Booking Images Controller mission-based bookingId ${id}`);

        if (!files || files.length === 0) {
            throw new AppError("At least one image is required", 400);
        }

        const filenames = files.map(file => file.filename);
        const result = await BookingServices.addBookingImages(Number(id), filenames);

        return res.status(201).json({
            message: "Booking images uploaded successfully",
            result
        });
    } catch (error: any) {
        const { id } = req.params;
        if (req.files) {
            const files = req.files as Express.Multer.File[];
            files.forEach(file => deleteFileIfExists(file.path));
        }

        // Cleanup the folder if it's empty
        const folderPath = path.join(process.cwd(), "uploads/bookings", `${id}-images`);
        deleteFolderIfEmpty(folderPath);

        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}

export async function getDashboardStats(req: AuthenticatedRequest, res: Response) {
    try {
        // logger.info(`Get Dashboard Stats Controller`);
        const stats = await BookingServices.getDashboardStats();
        return res.status(200).json({
            message: "Dashboard stats fetched successfully",
            data: stats
        });
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({ message: error.message });
        }
        return res.status(500).json({ message: error.message });
    }
}
