
import express from "express";

import {
  createTransaction,
  getTransactions
} from "../controllers/transactionController.js";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

router.post(
  "/:type",
  protect,
  authorizeRoles("admin", "staff"),
  createTransaction
);

router.get(
  "/",
  protect,
  authorizeRoles("admin", "staff"),
  getTransactions
);

export default router;
