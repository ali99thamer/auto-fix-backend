import { type Request, type Response, type NextFunction } from "express";
import { Prisma } from "../generated/prisma/client";
import { AppError } from "../utils/errors";
import logger from "../utils/logger";

// Global error handler
export const errorHandler = (
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    // Log the error for debugging
    logger.error(`Error: ${err.message}`);
    // console.error(err);

    // 1. Handle Trusted Operational Errors (AppError)
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            message: err.message,
        });
    }

    // 2. Handle Prisma/Database Errors
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        // P2002: Unique constraint failed
        if (err.code === 'P2002') {
            const field = (err.meta?.target as string[])?.join(', ') || 'field';
            return res.status(409).json({
                message: `Duplicate value entered for ${field}, please choose another value`,
            });
        }
        // P2025: Record to update not found
        if (err.code === 'P2025') {
            return res.status(404).json({
                message: "Record not found",
            });
        }
    }

    if (err instanceof Prisma.PrismaClientValidationError) {
        return res.status(400).json({
            message: "Invalid data format provided",
        });
    }

    if (err instanceof Prisma.PrismaClientInitializationError) {
        return res.status(500).json({
            message: "Database connection failed. Please try again later.",
        });
    }

    // 3. Handle Other/Unknown Errors
    return res.status(500).json({
        message: "Internal Server Error. Please try again later.",
        // Only show full error in development if needed, but safe to hide for now
        // error: process.env.NODE_ENV === 'development' ? err : undefined
    });
};