
import { Router } from "express";
import { register, login, requestOTP, verifyOTP, resetPassword, changePasswordFirstTime } from "./auth.controller";
import { validateRegister, validateLogin, validateRequestOTP, validateVerifyOTP, validateResetPassword, validateChangePasswordFirstTime } from "./auth.validator";

export const authRoutes = Router();

authRoutes.post("/register", validateRegister, register);
authRoutes.post("/login", validateLogin, login);
authRoutes.post("/request-otp", validateRequestOTP, requestOTP);
authRoutes.post("/verify-otp", validateVerifyOTP, verifyOTP);
authRoutes.post("/reset-password", validateResetPassword, resetPassword);
authRoutes.post("/change-password-first-time", validateChangePasswordFirstTime, changePasswordFirstTime);
