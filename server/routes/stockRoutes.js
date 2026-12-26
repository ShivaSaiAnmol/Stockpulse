
import express from "express";

import {
  adjustStock,
  getStockHistory
} from "../controllers/stockController.js";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// Both Admin and Staff can adjust stock
router.post("/:type", protect, authorizeRoles("admin", "staff"), adjustStock);

// Both can view stock history
router.get("/history", protect, authorizeRoles("admin", "staff"), getStockHistory);

export default router;
