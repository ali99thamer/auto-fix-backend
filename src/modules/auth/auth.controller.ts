
import type { Request, Response, NextFunction } from "express";
import { AuthServices } from "./auth.service";
import type { AuthenticatedRequest } from "../../middleware/authMiddleware";
import { AppError } from "../../utils/errors";
import logger from "../../utils/logger";


export async function register(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
        const { email, password, first_name, last_name, role } = req.body;
        const user = await AuthServices.register(first_name, last_name, email, password, role);
        return res.status(201).json({
            message: "User registered successfully",
            token: user.token,
            user: user.user
        })
    } catch (error: any) {
        next(error);
    }
}

export async function login(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
        console.log("Login Request body", req.body);
        // logger.warn(`Login Request body ${JSON.stringify(req.body)}`);
        const { email, password } = req.body;
        console.log(email, password);
        const user = await AuthServices.login(email, password);
        return res.status(200).json({
            message: "User logged in successfully",
            token: user.token,
            user: user.user
        })
    } catch (error: any) {
        next(error);
    }
}

export async function requestOTP(req: AuthenticatedRequest, res: Response) {
    try {
        const { email } = req.body;
        const user = await AuthServices.requestOTP(email);
        return res.status(200).json({
            message: "OTP sent successfully",
        })
    } catch (error: any) {
        // if the error is AppError return status with message
        if (error instanceof AppError) {
            // logger.error(`OTP Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        // if the error is not AppError return status 500 with message
        // logger.error(`OTP Error ${JSON.stringify(error)}`);
        return res.status(500).json({
            message: error.message,
        })
    }
}

export async function verifyOTP(req: AuthenticatedRequest, res: Response) {
    console.log("Verify OTP Request body", req.body);
    try {
        const { email, otp } = req.body;
        // logger.warn(`Verify OTP Request body ${JSON.stringify(req.body)}`);
        const user = await AuthServices.verifyOTP(email, otp);
        return res.status(200).json({
            message: "OTP verified successfully",
        })
    } catch (error: any) {
        // if the error is AppError return status with message
        if (error instanceof AppError) {
            // logger.error(`OTP Error ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        // if the error is not AppError return status 500 with message
        // logger.error(`OTP Error ${JSON.stringify(error)}`);
        return res.status(500).json({
            message: error.message,
        })
    }
}

export async function resetPassword(req: AuthenticatedRequest, res: Response) {
    try {
        const { email, password } = req.body;
        const user = await AuthServices.resetPassword(email, password);
        return res.status(200).json({
            message: "Password reset successfully",
        })
    } catch (error: any) {
        // if the error is AppError return status with message
        if (error instanceof AppError) {
            // logger.error(`Password Reset AppError ${JSON.stringify(error)}`);
            return res.status(error.statusCode).json({
                message: error.message,
            })
        }
        // if the error is not AppError return status 500 with message
        // logger.error(`Password Reset Error ${JSON.stringify(error)}`);
        return res.status(500).json({
            message: error.message,
        })
    }
}

export async function changePasswordFirstTime(req: AuthenticatedRequest, res: Response) {
    try {
        const { email, currentPassword, newPassword } = req.body;
        const result = await AuthServices.changePasswordFirstTime(email, currentPassword, newPassword);
        return res.status(200).json(result);
    } catch (error: any) {
        if (error instanceof AppError) {
            return res.status(error.statusCode).json({
                message: error.message,
            });
        }
        return res.status(500).json({
            message: error.message,
        });
    }
}
