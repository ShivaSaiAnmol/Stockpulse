
import mongoose from "mongoose";
import Product from "../models/Product.js";
import Transaction from "../models/Transaction.js";
import StockMovement from "../models/StockMovement.js";

const createTransaction = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { type } = req.params;
    const { productId, quantity, unitPrice, partyName } = req.body;

    if (!["purchase", "sale"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction type."
      });
    }

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID."
      });
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number."
      });
    }

    if (
      typeof unitPrice !== "number" ||
      !Number.isFinite(unitPrice) ||
      unitPrice < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Unit price must be a valid non-negative number."
      });
    }

    let transaction;

    await session.withTransaction(async () => {
      const product = await Product.findById(productId).session(session);

      if (!product) {
        const error = new Error("Product not found.");
        error.statusCode = 404;
        throw error;
      }

      const previousQuantity = product.quantity;
      let newQuantity;

      if (type === "purchase") {
        newQuantity = previousQuantity + quantity;
      } else {
        if (previousQuantity < quantity) {
          const error = new Error("Insufficient stock for this sale.");
          error.statusCode = 400;
          throw error;
        }

        newQuantity = previousQuantity - quantity;
      }

      product.quantity = newQuantity;
      await product.save({ session });

      const totalAmount = Number(
        (quantity * unitPrice).toFixed(2)
      );

      const records = await Transaction.create(
        [{
          type: type.toUpperCase(),
          product: product._id,
          quantity,
          unitPrice,
          totalAmount,
          partyName: partyName || "",
          performedBy: req.user._id
        }],
        { session }
      );

      await StockMovement.create(
        [{
          product: product._id,
          type: type === "purchase" ? "IN" : "OUT",
          quantity,
          previousQuantity,
          newQuantity,
          reason: `${type.toUpperCase()} transaction`,
          performedBy: req.user._id
        }],
        { session }
      );

      transaction = records[0];
    });

    return res.status(201).json({
      success: true,
      message: `${type} recorded successfully.`,
      transaction
    });

  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Transaction failed."
    });

  } finally {
    await session.endSession();
  }
};

const getTransactions = async (req, res) => {
  try {
    const { type } = req.query;

    const filter = {};

    if (type) {
      const normalizedType = type.toUpperCase();

      if (!["PURCHASE", "SALE"].includes(normalizedType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid transaction filter."
        });
      }

      filter.type = normalizedType;
    }

    const transactions = await Transaction.find(filter)
      .populate("product", "name sku")
      .populate("performedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: transactions.length,
      transactions
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch transactions."
    });
  }
};

export { createTransaction, getTransactions };
