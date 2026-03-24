import multer from "multer";
import path from "path";
import fs from "fs";
import logger from "./logger";
import { AppError } from "./errors";


const createStorage = (folder: string) => {

    const uploadDir = path.join(process.cwd(), folder);

    //create folder if not exists
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }

    const storage = multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, uploadDir);
        },
        filename: (req, file, cb) => {
            const uniqueName =
                Date.now() + "-" + Math.round(Math.random() * 1e9);
            cb(null, uniqueName + path.extname(file.originalname));
        },
    });

    return storage;
};

export const uploadServiceImage = multer({
    storage: createStorage("uploads/services"),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

export const uploadUserImage = multer({
    storage: createStorage("uploads/users"),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

export const uploadBookingImage = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => {
            const bookingId = req.params.id;
            const uploadDir = path.join(process.cwd(), "uploads/bookings", `${bookingId}-images`);
            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }
            cb(null, uploadDir);
        },
        filename: (req, file, cb) => {
            const bookingId = req.params.id;
            const mission = file.fieldname;
            cb(null, `${bookingId}_${mission}${path.extname(file.originalname)}`);
        },
    }),
    fileFilter: (req, file, cb) => {
        const bookingId = req.params.id;
        const mission = file.fieldname;
        const filename = `${bookingId}_${mission}${path.extname(file.originalname)}`;
        const filePath = path.join(process.cwd(), "uploads/bookings", `${bookingId}-images`, filename);

        if (fs.existsSync(filePath)) {
            return cb(new AppError(`File ${filename} already exists in the folder`, 400) as any, false);
        }
        cb(null, true);
    },
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});



export const deleteFileIfExists = (filePath: string) => {
    // logger.info(`Delete File If Exists Request filePath ${JSON.stringify(filePath)}`);
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }
};

export const deleteFolderIfEmpty = (folderPath: string) => {
    // logger.info(`Delete Folder If Empty Request folderPath ${JSON.stringify(folderPath)}`);
    if (fs.existsSync(folderPath)) {
        const files = fs.readdirSync(folderPath);
        if (files.length === 0) {
            fs.rmdirSync(folderPath);
        }
    }
};


