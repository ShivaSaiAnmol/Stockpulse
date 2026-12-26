
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import StockMovement from "../models/StockMovement.js";

export const getDashboardOverview = async (req, res) => {
  try {
    // Fetch dashboard statistics
    const [
      totalProducts,
      totalCategories,
      stockResult,
      lowStockProducts,
      categoryStock,
      recentTransactions
    ] = await Promise.all([
      Product.countDocuments(),

      Category.countDocuments(),

      Product.aggregate([
        {
          $group: {
            _id: null,
            totalQuantity: { $sum: "$quantity" }
          }
        }
      ]),

      Product.countDocuments({
        $expr: {
          $lte: ["$quantity", "$minStockLevel"]
        }
      }),

      // Stock quantity grouped by category
      Product.aggregate([
        {
          $group: {
            _id: "$category",
            totalQuantity: { $sum: "$quantity" },
            productCount: { $sum: 1 }
          }
        },
        {
          $lookup: {
            from: "categories",
            localField: "_id",
            foreignField: "_id",
            as: "category"
          }
        },
        {
          $unwind: {
            path: "$category",
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $project: {
            _id: 0,
            name: {
              $ifNull: ["$category.name", "Uncategorized"]
            },
            totalQuantity: 1,
            productCount: 1
          }
        },
        {
          $sort: { totalQuantity: -1 }
        }
      ]),

      // Latest five stock movements
      StockMovement.find()
        .populate("product", "name sku")
        .populate("performedBy", "name")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
    ]);

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          totalProducts,
          totalCategories,
          totalStock: stockResult[0]?.totalQuantity || 0,
          lowStockProducts
        },
        categoryStock,
        recentTransactions
      }
    });

  } catch (error) {
    console.error("Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard data."
    });
  }
};
