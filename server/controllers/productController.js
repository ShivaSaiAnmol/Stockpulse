import Product from "../models/Product.js";
import Category from "../models/Category.js";
import mongoose from "mongoose";

const isValidObjectId = (id) => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};

// CREATE PRODUCT

export const createProduct = async (req, res) => {
  try {
    const {
      name,
      sku,
      category,
      description,
      purchasePrice,
      sellingPrice,
      quantity,
      minStockLevel
    } = req.body;

    // Check required fields
    if (
      !name?.trim() ||
      !sku?.trim() ||
      !category ||
      purchasePrice === undefined ||
      sellingPrice === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields"
      });
    }

    // Check category
    const existingCategory = await Category.findById(category);

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    // Create product
    const product = await Product.create({
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      category,
      description: description || "",
      purchasePrice: Number(purchasePrice),
      sellingPrice: Number(sellingPrice),
      quantity: quantity === undefined ? 0 : Number(quantity),
      minStockLevel: minStockLevel === undefined ? 0 : Number(minStockLevel)
    });

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product
    });

  } catch (error) {
    console.error("Create Product Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Product SKU already exists"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create product"
    });
  }
};


// GET ALL PRODUCTS

export const getProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      stockStatus,
      page = 1,
      limit = 10
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid page or limit."
      });
    }

    const filter = {};

    // Search by product name or SKU
    if (search && search.trim()) {
      const safeSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { name: { $regex: safeSearch, $options: "i" } },
        { sku: { $regex: safeSearch, $options: "i" } }
      ];
    }

    // Filter by category
    if (category) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID."
        });
      }

      filter.category = category;
    }

    // Filter by stock status
    if (stockStatus === "low") {
      filter.$expr = {
        $lte: ["$quantity", "$minStockLevel"]
      };
    } else if (stockStatus === "out") {
      filter.quantity = 0;
    } else if (stockStatus === "in") {
      filter.$expr = {
        $gt: ["$quantity", "$minStockLevel"]
      };
    } else if (stockStatus) {
      return res.status(400).json({
        success: false,
        message: "Invalid stock status."
      });
    }

    const skip = (pageNumber - 1) * limitNumber;

    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .populate("category", "name")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber),

      Product.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      count: products.length,
      totalProducts,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalProducts / limitNumber),
      products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch products."
    });
  }
};


// GET PRODUCT BY ID
export const getProductById = async (req, res) => {
  try {

    // Validate ID
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await Product.findById(req.params.id)
      .populate("category", "name");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res) => {
  try {

    // Validate Product ID
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    // Allowed fields
    const allowedFields = [
      "name",
      "sku",
      "category",
      "description",
      "purchasePrice",
      "sellingPrice",
      "minStockLevel"
    ];

    const updateData = {};

    // Only accept provided fields
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    // Check empty update request
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update"
      });
    }

    // Check category existence
    if (updateData.category) {
      if (!isValidObjectId(updateData.category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category ID"
        });
      }

      const categoryExists = await Category.findById(updateData.category);

      if (!categoryExists) {
        return res.status(404).json({
          success: false,
          message: "Category not found"
        });
      }
    }

    // Update product
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      {
        new: true,
        runValidators: true
      }
    ).populate("category", "name");

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: product
    });

  } catch (error) {

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "SKU already exists"
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// DELETE PRODUCT
// DELETE PRODUCT
export const deleteProduct = async (req, res) => {
  try {

    // Validate Product ID
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    // Find and delete product
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


export const getLowStockProducts = async (req, res) => {
  try {
    const products = await Product.find({
      $expr: {
        $lte: ["$quantity", "$minStockLevel"]
      }
    }).populate("category", "name");

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch low-stock products."
    });
  }
};
