
import { prisma } from "../../config/prisma";
import { UserRole } from "../../generated/prisma/enums";
import { ResponseException } from "../../utils/errors";

import { comparePassword, hashPassword } from "../../utils/hash";
import { generateToken } from "../../utils/jwt";
import logger from "../../utils/logger";
import { generateOTP, getOTPExpiry, sendEmail } from "../../utils/otp";


export class AuthServices {
    static async register(firstName: string, lastName: string, email: string, password: string, role: UserRole) {
        //check if user exist
        const existUser = await prisma.user.findUnique({ where: { email: email } });
        // logger.info(`Register user is exist ${existUser}`);
        if (existUser) {
            throw new ResponseException("User already exists", 404);
        }
        //hash password
        const hashedPassword = await hashPassword(password);

        //creat user
        const user = await prisma.user.create({
            data: {
                first_name: firstName,
                last_name: lastName,
                email: email,
                hashed_password: hashedPassword,
                role: role,
                phone_number: "+9647730050238",
                profile_photo: "default",

            },
            select: {
                email: true,
                first_name: true,
                last_name: true,
                role: true,
                profile_photo: true,
                phone_number: true
            }
        });

        // Generate Token
        const payload = { email: user.email, firstName: user.first_name, role: user.role, isFirstTimeLogin: true }
        const token = generateToken(payload);
        return { token, user };

    }

    //login user
    static async login(email: string, password: string) {
        //get user from DB user email
        const cleanEmail = email.trim();
        const user = await prisma.user.findUnique({ where: { email: cleanEmail } });
        // logger.warn(`Login user is exist ${user}`);
        if (!user) {
            throw new ResponseException("Invalid email or password", 401);
        }

        //compare password
        const isPasswordValid = await comparePassword(password, user.hashed_password);
        if (!isPasswordValid) {
            throw new ResponseException("Invalid email or password", 401);
        }

        // Remove password from user object
        const { hashed_password, ...userWithoutPassword } = user;

        // Generate Token
        const payload = { email: user.email, firstName: user.first_name, role: user.role, isFirstTimeLogin: user.isFirstTimeLogin }
        const token = generateToken(payload);
        return { token, user: { ...userWithoutPassword, isFirstTimeLogin: user.isFirstTimeLogin } };
    }
    static async requestOTP(email: string) {
        //get user from DB user email
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new ResponseException("User not found", 404);
        }
        //generate OTP 
        const code = generateOTP();
        const expiresAt = getOTPExpiry(5);

        //save OTP to Db
        await prisma.oTP.create({
            data: {
                email,
                code: code.toString(),
                expiresAt

            }
        });
        await sendEmail(email, "Your OTP is", `Your OTP code is ${code}. This code will expire in 5 minutes`);
        return { messaage: "OTP sent successfully" };
    }
    static async verifyOTP(email: string, code: string) {
        //get user from DB by email
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new ResponseException("User not found", 404);
        }
        const otp = await prisma.oTP.findFirst({ where: { email }, orderBy: { expiresAt: "desc" } });
        // logger.warn(`OTP found ${otp?.code}`);

        if (!otp) {
            throw new ResponseException("OTP not found", 404);
        }
        // logger.info(`is otp equal or not ${otp.code === code}`);
        // logger.info(`is otp not equal ${otp.code !== code}`);

        if (otp.code !== code) {
            throw new ResponseException("Invalid OTP", 401);
        }
        if (otp.expiresAt < new Date()) {
            throw new ResponseException("OTP expired", 401);
        }
        otp.verified = true;
        await prisma.oTP.update({
            where: { id: otp.id },
            data: otp
        });
        return { messaage: "OTP verified successfully" };
    }

    static async resetPassword(email: string, password: string) {
        //get user from DB by email
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new ResponseException("User not found", 404);
        }
        //check if user is verified
        const otp = await prisma.oTP.findFirst({ where: { email }, orderBy: { expiresAt: "desc" } });
        if (!otp) {
            throw new ResponseException("OTP not verified", 404);
        }
        if (!otp.verified) {
            throw new ResponseException("OTP not verified", 401);
        }
        //hash password
        const hashedPassword = await hashPassword(password);
        //update user password
        await prisma.user.update({ where: { email }, data: { hashed_password: hashedPassword } });
        //remove otp after verify no data store by time will be very large data
        await prisma.oTP.delete({ where: { id: otp.id } });
        return { messaage: "Password reset successfully" };
    }

    static async changePasswordFirstTime(email: string, currentPassword: string, newPassword: string) {
        // Find user
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new ResponseException("User not found", 404);
        }

        // Check if it really is first time login
        if (!user.isFirstTimeLogin) {
            throw new ResponseException("Password has already been changed once or this is not your first login", 400);
        }

        // Compare current password
        const isPasswordValid = await comparePassword(currentPassword, user.hashed_password);
        if (!isPasswordValid) {
            throw new ResponseException("Invalid current password", 401);
        }

        // Hash new password
        const hashedPassword = await hashPassword(newPassword);

        // Update user
        await prisma.user.update({
            where: { email },
            data: {
                hashed_password: hashedPassword,
                isFirstTimeLogin: false
            }
        });

        return { message: "Password updated successfully" };
    }
}