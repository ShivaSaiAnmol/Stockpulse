
import { useEffect, useState } from "react";
import { ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import API from "../services/api";
import "./StockManagement.css";

function StockManagement() {
  const [products, setProducts] = useState([]);
  const [product, setProduct] = useState("");
  const [type, setType] = useState("in");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      const response = await API.get("/products", {
        params: { limit: 1000 },
      });
      setProducts(response.data.products || []);
    } catch {
      setError("Unable to load products.");
    }
  };

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        const response = await API.get("/products", {
          params: { limit: 1000 },
        });
        if (active) setProducts(response.data.products || []);
      } catch {
        if (active) setError("Unable to load products.");
      }
    };

    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!product || !quantity || Number(quantity) <= 0 ||
        !Number.isInteger(Number(quantity))) {
      setError("Select a product and enter a valid whole quantity.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await API.post("/stock", {
        product,
        type,
        quantity: Number(quantity),
        reason,
      });

      alert(`Stock ${type === "in" ? "added" : "removed"} successfully!`);

      setProduct("");
      setQuantity("");
      setReason("");
      fetchProducts();
    } catch (err) {
      setError(
        err.response?.data?.message || "Stock update failed. Check your API route."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="stock-page">
      <div className="stock-heading">
        <h1>Stock Management</h1>
        <p>Manage stock additions and removals.</p>
      </div>

      <div className="stock-panel">
        <h3>Update Stock</h3>

        <form onSubmit={handleSubmit}>
          <label>Transaction Type</label>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="in">Stock In</option>
            <option value="out">Stock Out</option>
          </select>

          <label>Select Product</label>
          <select value={product} onChange={(e) => setProduct(e.target.value)}>
            <option value="">Choose a product</option>
            {products.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name} (Available: {item.quantity})
              </option>
            ))}
          </select>

          <label>Quantity</label>
          <input
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="Enter quantity"
          />

          <label>Reason</label>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Purchase, sale, damaged, etc."
          />

          {error && <p className="stock-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {type === "in" ? (
              <ArrowDownCircle size={18} />
            ) : (
              <ArrowUpCircle size={18} />
            )}
            {loading ? "Processing..." : "Update Stock"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default StockManagement;
