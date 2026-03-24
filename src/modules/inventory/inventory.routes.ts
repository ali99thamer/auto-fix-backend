import { Router } from "express";
import { protect, restrictTo } from "../../middleware/authMiddleware";
import {
    createInventory,
    deleteInventory,
    getAllInventory,
    getInventoryById,
    updateInventory,
    joinService,
    reactivateInventory,
    getInventoryAuditLogs
} from "./inventory.controller";
import {
    createInventoryValidator,
    updateInventoryValidator,
    joinServiceValidator
} from "./inventory.validator";

const router = Router();

// Apply authentication to all routes
router.use(protect);

// Public-ish routes (authenticated users)
router.get("/", getAllInventory);
router.get("/:id", getInventoryById);

// Admin/Manager routes
router.post("/", restrictTo("ADMIN", "MANAGER"), createInventoryValidator, createInventory);
router.put("/:id", restrictTo("ADMIN", "MANAGER"), updateInventoryValidator, updateInventory);
router.delete("/:id", restrictTo("ADMIN", "MANAGER"), deleteInventory);
router.put("/:id/reactivate", restrictTo("ADMIN", "MANAGER"), reactivateInventory);
router.get("/:id/audit-logs", restrictTo("ADMIN", "MANAGER"), getInventoryAuditLogs);

// Join service route
router.post("/join-service", restrictTo("ADMIN", "MANAGER"), joinServiceValidator, joinService);

export const inventoryRoutes = router;
