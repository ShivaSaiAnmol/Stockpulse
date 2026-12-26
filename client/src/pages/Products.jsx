
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, Package, Pencil, Trash2 } from "lucide-react";
import API from "../services/api";
import "./Products.css";

function Products() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [stockStatus, setStockStatus] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await API.get("/categories");
        setCategories(response.data.data || []);
      } catch (err) {
        console.error("Category loading failed:", err);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get("/products", {
          params: {
            search,
            category,
            stockStatus,
            page,
            limit: 10,
          },
        });

        setProducts(response.data.products || []);
        setTotalPages(response.data.totalPages || 1);
        setTotalProducts(response.data.totalProducts || 0);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load products."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [search, category, stockStatus, page, refresh]);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/products/${id}`);

      alert("Product deleted successfully!");

      if (products.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        setRefresh((prev) => prev + 1);
      }
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete product."
      );
    }
  };

  return (
    <div className="products-page">
      <div className="products-heading">
        <div>
          <h1>Products</h1>
          <p>Manage and monitor your inventory.</p>
        </div>

        <button
          className="add-product-btn"
          onClick={() => navigate("/products/add")}
        >
          <Plus size={18} />
          Add Product
        </button>
      </div>

      <div className="products-toolbar">
        <div className="products-search">
          <Search size={18} />
          <input
            placeholder="Search product name or SKU..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Categories</option>
          {categories.map((item) => (
            <option key={item._id} value={item._id}>
              {item.name}
            </option>
          ))}
        </select>

        <select
          value={stockStatus}
          onChange={(e) => {
            setStockStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Stock</option>
          <option value="in">In Stock</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>
        </select>
      </div>

      <div className="products-count">
        Showing {products.length} of {totalProducts} products
      </div>

      <div className="products-table-panel">
        {loading ? (
          <p className="products-message">Loading products...</p>
        ) : error ? (
          <p className="products-error">{error}</p>
        ) : products.length === 0 ? (
          <div className="products-empty">
            <Package size={36} />
            <h3>No products found</h3>
            <p>Try changing your search or filters.</p>
          </div>
        ) : (
          <div className="products-table-wrapper">
            <table className="products-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Purchase Price</th>
                  <th>Selling Price</th>
                  <th>Min Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>{product.name}</td>
                    <td>{product.sku}</td>
                    <td>{product.category?.name || "—"}</td>
                    <td>{product.quantity}</td>
                    <td>₹{product.purchasePrice}</td>
                    <td>₹{product.sellingPrice}</td>
                    <td>{product.minStockLevel}</td>

                    <td className="product-actions">
                      <button
                        type="button"
                        title="Edit Product"
                        onClick={() =>
                          navigate(`/products/edit/${product._id}`)
                        }
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        title="Delete Product"
                        onClick={() => handleDelete(product._id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="products-pagination">
        <button
          disabled={page <= 1 || loading}
          onClick={() => setPage((prev) => prev - 1)}
        >
          Previous
        </button>

        <span>
          Page {page} of {totalPages}
        </span>

        <button
          disabled={page >= totalPages || loading}
          onClick={() => setPage((prev) => prev + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Products;
