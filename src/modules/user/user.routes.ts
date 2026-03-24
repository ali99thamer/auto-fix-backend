import { Router } from "express";
import { protect, restrictTo } from "../../middleware/authMiddleware";
import { deleteUser, getAllUsers, getProfile, getUser, updateProfilePhoto, updateUser, getAllTechnicians, getAllCustomers, getAllEngineers, reactivateUser } from "./user.controller";
import { validateUpdateUser } from "./user.validator";
import { uploadUserImage } from "../../utils/multer"; // Assuming uploadUserImage exists or use generic upload

// Define router
export const userRoutes = Router();

// Groups
userRoutes.use(protect); // All routes below are protected

// User Profile (for currently logged in user)
userRoutes.get("/me", getProfile);
userRoutes.put("/me", validateUpdateUser, updateUser);
userRoutes.patch("/me/photo", uploadUserImage.single("image"), updateProfilePhoto);

// Admin Routes
userRoutes.get("/", restrictTo("ADMIN"), getAllUsers);
userRoutes.get("/technicians", restrictTo("ADMIN"), getAllTechnicians);
userRoutes.get("/customers", restrictTo("ADMIN"), getAllCustomers);
userRoutes.get("/engineers", restrictTo("ADMIN"), getAllEngineers);
userRoutes.delete("/:email", restrictTo("ADMIN"), deleteUser);
userRoutes.patch("/:email/reactivate", restrictTo("ADMIN"), reactivateUser);

// General User Routes (Get specific user by email - accessible by Admin or maybe others?)
// Let's restrict getting other users by email to Admin for now, or maybe Manager.
userRoutes.get("/:email", restrictTo("ADMIN", "MANAGER"), getUser);
