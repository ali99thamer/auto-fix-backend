import { Request, Response } from "express";
import path from "path";
import fs from "fs";
import { AppError } from "../../utils/errors";

export async function getImage(req: Request, res: Response) {
    const folder = req.params.folder as string;
    const filename = req.params.filename as string;

    if (!folder || !filename) {
        return res.status(400).json({ message: "Folder and filename are required" });
    }

    // Allow only specific folders for security
    const allowedFolders = ["users", "services"];
    if (!allowedFolders.includes(folder)) {
        return res.status(400).json({ message: "Invalid folder" });
    }

    const filePath = path.join(process.cwd(), "uploads", folder, filename);

    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: "Image not found" });
    }

    return res.sendFile(filePath);
}

export async function getBookingImage(req: Request, res: Response) {
    const bookingId = req.params.bookingId as string;
    const filename = req.params.filename as string;

    if (!bookingId || !filename) {
        return res.status(400).json({ message: "Booking ID and filename are required" });
    }

    const filePath = path.join(
        process.cwd(),
        "uploads",
        "bookings",
        `${bookingId}-images`,
        filename
    );

    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: "Image not found" });
    }

    return res.sendFile(filePath);
}
