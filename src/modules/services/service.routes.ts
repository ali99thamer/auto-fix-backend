import { Router } from "express";
import { protect, restrictTo } from "../../middleware/authMiddleware";
import { createService, deleteService, getAllServices, getServiceByName, updateService, updateServiceImage, getDeactivatedServices, reactivateService, getServiceAuditLogs } from "./service.controller";
import { createServiceValidator, updateServiceValidator } from "./service.validator";
import { uploadServiceImage } from "../../utils/multer";


export const serviceRoutes = Router();
serviceRoutes.use(protect)
serviceRoutes.get("/", getAllServices);
serviceRoutes.get("/deactive", restrictTo("ADMIN"), getDeactivatedServices);
serviceRoutes.get("/:name", getServiceByName);
serviceRoutes.use(restrictTo("ADMIN"));
serviceRoutes.post("/", uploadServiceImage.single("image"), createServiceValidator, createService);
serviceRoutes.put("/", uploadServiceImage.single("image"), updateServiceValidator, updateService);
serviceRoutes.delete("/:name", deleteService);
serviceRoutes.patch("/:name/image", uploadServiceImage.single("image"), updateServiceImage);
serviceRoutes.patch("/:name/reactivate", reactivateService);
serviceRoutes.get("/:name/audit-logs", getServiceAuditLogs);



