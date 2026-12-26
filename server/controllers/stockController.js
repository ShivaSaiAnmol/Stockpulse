
import mongoose from "mongoose";
import Product from "../models/Product.js";
import StockMovement from "../models/StockMovement.js";

const adjustStock = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { productId, quantity, reason } = req.body;
    const { type } = req.params;

    // Validate movement type
    if (!["in", "out"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock movement type."
      });
    }

    // Validate product ID
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID."
      });
    }

    // Validate quantity
    if (
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive whole number."
      });
    }

    let updatedProduct;
    let movement;

    await session.withTransaction(async () => {
      const product = await Product.findById(productId)
        .session(session);

      if (!product) {
        const error = new Error("Product not found.");
        error.statusCode = 404;
        throw error;
      }

      const previousQuantity = product.quantity;

      let newQuantity;

      if (type === "in") {
        newQuantity = previousQuantity + quantity;
      } else {
        if (previousQuantity < quantity) {
          const error = new Error("Insufficient stock available.");
          error.statusCode = 400;
          throw error;
        }

        newQuantity = previousQuantity - quantity;
      }

      product.quantity = newQuantity;

      await product.save({ session });

      const records = await StockMovement.create(
        [{
          product: product._id,
          type: type.toUpperCase(),
          quantity,
          previousQuantity,
          newQuantity,
          reason: reason || "",
          performedBy: req.user._id
        }],
        { session }
      );

      updatedProduct = product;
      movement = records[0];
    });

    return res.status(200).json({
      success: true,
      message: `Stock ${type} successful.`,
      product: updatedProduct,
      movement
    });

  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Stock adjustment failed."
    });

  } finally {
    await session.endSession();
  }
};

const getStockHistory = async (req, res) => {
  try {
    const movements = await StockMovement.find()
      .populate("product", "name sku")
      .populate("performedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: movements.length,
      movements
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch stock history."
    });
  }
};

export { adjustStock, getStockHistory };
