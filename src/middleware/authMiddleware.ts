import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma";
import * as multer from "multer";
import { verify } from "crypto";
import { verifyToken } from "../utils/jwt";
import logger from "../utils/logger";
// An interface to extend the default Request object with a user property
export interface AuthenticatedRequest extends Request {
    user?: any; // Your existing user property
    file?: Express.Multer.File; // Add this for single file uploads
}

export const protect = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // logger.info(`Protect Request headers ${JSON.stringify(req.headers)}`);
    let token;

    // 1) Check for token and if it starts with 'Bearer'
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
        token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        // 2) Verify token
        const decoded: any = verifyToken(token);


        // 3) Check if user still exists
        const currentUser = await prisma.user.findUnique({ where: { email: decoded.email } });
        if (!currentUser) {
            return res.status(401).json({ message: "The user belonging to this token does no longer exist." });
        }

        // 4) Grant access to protected route
        req.user = currentUser;
        next();
    } catch (err) {
        console.error("Protect Error", err);
        return res.status(401).json({ message: "Invalid token." });
    }
};

export const restrictTo = (...roles: string[]) => {
    // logger.info(`Restrict To Request roles ${JSON.stringify(roles)}`);
    return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
        // roles is an array like ['MANAGER', 'TECHNICIAN'].
        // req.user.role will be something like 'CUSTOMER'
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ message: "You do not have permission to perform this action" });
        }

        next();
    };
};