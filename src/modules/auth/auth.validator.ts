import { log } from "console";
import { UserRole } from "../../generated/prisma/enums";
import { type Request, type Response, type NextFunction } from "express";
import logger from "../../utils/logger";


const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export const validateRegister = (req: Request, res: Response, next: NextFunction) => {
    const { first_name, last_name, email, password, role } = req.body;
    console.log("Register Request", req.body);
    if (!first_name || !last_name || !email || !password || !role) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }
    if (!passwordRegex.test(password)) {
        return res.status(400).json({ message: "Invalid password format" });
    }
    if (!Object.values(UserRole).includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
    }
    next();
};

export const validateLogin = (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;
    // logger.warn(`Validate Login email ${email} password ${password}`);
    if (!email || !password) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }
    if (!passwordRegex.test(password)) {
        return res.status(400).json({ message: "Invalid password format" });
    }
    next();
};

export const validateRequestOTP = (req: Request, res: Response, next: NextFunction) => {

    const { email } = req.body;
    // logger.info(`Validate Request OTP email ${email}`);
    if (!email) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }
    next();
};
export const validateVerifyOTP = (req: Request, res: Response, next: NextFunction) => {
    const { email, otp } = req.body;
    if (!email || !otp) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }
    next();
}
export const validateResetPassword = (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }
    if (!passwordRegex.test(password)) {
        return res.status(400).json({ message: "Invalid password format" });
    }
    next();
};

export const validateChangePasswordFirstTime = (req: Request, res: Response, next: NextFunction) => {
    console.log("Change Password First Time Request", req.body);
    const { email, currentPassword, newPassword } = req.body;
    if (!email || !currentPassword || !newPassword) {
        return res.status(400).json({ message: "Missing required fields" });
    }
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }
    if (!passwordRegex.test(newPassword)) {
        console.log("Invalid new password format");
        return res.status(400).json({ message: "Invalid new password format" });
    }
    next();
};
