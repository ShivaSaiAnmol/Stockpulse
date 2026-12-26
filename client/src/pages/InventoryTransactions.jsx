
import { useEffect, useState } from "react";

import {
  ShoppingCart,
  ShoppingBag,
  History,
  ArrowDownCircle,
  ArrowUpCircle,
  RefreshCw
} from "lucide-react";

import API from "../services/api";
import "./InventoryTransactions.css";

function InventoryTransactions() {
  const [activeTab, setActiveTab] = useState("purchase");

  const [products, setProducts] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [form, setForm] = useState({
    productId: "",
    quantity: "",
    reason: ""
  });

  const [loading, setLoading] = useState(false);
  const [productsLoading, setProductsLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      setProductsLoading(true);
      setError("");

      const response = await API.get("/products", {
        params: {
          page: 1,
          limit: 100
        }
      });

      const productList = response.data.products || [];

      setProducts(Array.isArray(productList) ? productList : []);

    } catch (err) {
      console.error("Fetch products error:", err);

      setProducts([]);

      setError(
        err.response?.data?.message ||
        "Unable to load products."
      );
    } finally {
      setProductsLoading(false);
    }
  };

  // FETCH STOCK HISTORY
  const fetchHistory = async () => {
    try {
      setHistoryLoading(true);

      const response = await API.get("/stock/history");

      setTransactions(response.data.movements || []);

    } catch (err) {
      console.error("Fetch history error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load stock history."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  // INITIAL LOAD
  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        const response = await API.get("/products", {
          params: { page: 1, limit: 100 }
        });
        if (active) {
          const productList = response.data.products || [];
          setProducts(Array.isArray(productList) ? productList : []);
        }
      } catch (err) {
        console.error("Fetch products error:", err);
        if (active) {
          setProducts([]);
          setError(
            err.response?.data?.message || "Unable to load products."
          );
        }
      } finally {
        if (active) setProductsLoading(false);
      }
    };

    const loadHistory = async () => {
      try {
        const response = await API.get("/stock/history");
        if (active) {
          setTransactions(response.data.movements || []);
        }
      } catch (err) {
        console.error("Fetch history error:", err);
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load stock history."
          );
        }
      } finally {
        if (active) setHistoryLoading(false);
      }
    };

    loadProducts();
    loadHistory();
    return () => {
      active = false;
    };
  }, []);

  // TAB CHANGE
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError("");
    setSuccess("");

    if (tab === "history") {
      fetchHistory();
    }
  };

  // INPUT CHANGE
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // PURCHASE / SALE
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.productId) {
      setError("Please select a product.");
      return;
    }

    const quantity = Number(form.quantity);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setError("Enter a valid positive whole quantity.");
      return;
    }

    try {
      setLoading(true);

      const endpoint =
        activeTab === "purchase" ? "in" : "out";

      const response = await API.post(
        `/stock/${endpoint}`,
        {
          productId: form.productId,
          quantity,
          reason: form.reason.trim()
        }
      );

      setSuccess(
        response.data.message ||
        "Transaction recorded successfully."
      );

      setForm({
        productId: "",
        quantity: "",
        reason: ""
      });

      await fetchProducts();
      await fetchHistory();

    } catch (err) {
      console.error("Transaction error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to record transaction."
      );
    } finally {
      setLoading(false);
    }
  };

  // REFRESH ALL DATA
  const handleRefresh = () => {
    setError("");
    setSuccess("");

    fetchProducts();
    fetchHistory();
  };

  return (
    <div className="transactions-page">

      {/* HEADER */}
      <div className="transactions-heading">
        <div>
          <h1>Inventory Transactions</h1>
          <p>Manage purchases, sales and stock history.</p>
        </div>

        <button
          type="button"
          className="transaction-refresh"
          onClick={handleRefresh}
          disabled={productsLoading || historyLoading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* TABS */}
      <div className="transaction-tabs">

        <button
          type="button"
          className={activeTab === "purchase" ? "active" : ""}
          onClick={() => handleTabChange("purchase")}
        >
          <ShoppingBag size={18} />
          Purchases
        </button>

        <button
          type="button"
          className={activeTab === "sale" ? "active" : ""}
          onClick={() => handleTabChange("sale")}
        >
          <ShoppingCart size={18} />
          Sales
        </button>

        <button
          type="button"
          className={activeTab === "history" ? "active" : ""}
          onClick={() => handleTabChange("history")}
        >
          <History size={18} />
          Stock History
        </button>

      </div>

      {/* MESSAGES */}
      {error && (
        <p className="transaction-error">{error}</p>
      )}

      {success && (
        <p className="transaction-success">{success}</p>
      )}

      

      {/* PURCHASE AND SALES */}
      {activeTab !== "history" && (

        <div className="transaction-panel">

          <h3>
            {activeTab === "purchase"
              ? "Record Purchase"
              : "Record Sale"}
          </h3>

          <p className="transaction-description">
            {activeTab === "purchase"
              ? "Add incoming products to your inventory."
              : "Record products leaving your inventory."}
          </p>

          <form onSubmit={handleSubmit}>

            <label>Select Product</label>

            <select
              name="productId"
              value={form.productId}
              onChange={handleChange}
              required
            >
              <option value="">
                {productsLoading
                  ? "Loading products..."
                  : "Choose a product"}
              </option>

              {products.map((product) => (
                <option
                  key={product._id}
                  value={product._id}
                >
                  {product.name} - Available: {product.quantity}
                </option>
              ))}
            </select>

            {!productsLoading && products.length === 0 && (
              <p className="transaction-error">
                No products found. Click Refresh to try again.
              </p>
            )}

            <label>Quantity</label>

            <input
              type="number"
              name="quantity"
              min="1"
              step="1"
              placeholder="Enter quantity"
              value={form.quantity}
              onChange={handleChange}
              required
            />

            <label>Reason</label>

            <input
              type="text"
              name="reason"
              placeholder="Purchase, customer sale, etc."
              value={form.reason}
              onChange={handleChange}
            />

            <button
              type="submit"
              disabled={loading || productsLoading}
            >
              {activeTab === "purchase" ? (
                <ArrowDownCircle size={18} />
              ) : (
                <ArrowUpCircle size={18} />
              )}

              {loading
                ? "Processing..."
                : activeTab === "purchase"
                  ? "Record Purchase"
                  : "Record Sale"}
            </button>

          </form>
        </div>
      )}

      {/* STOCK HISTORY */}
      {activeTab === "history" && (

        <div className="transaction-panel">

          <h3>Stock Transaction History</h3>

          {historyLoading ? (
            <p className="transaction-empty">
              Loading history...
            </p>
          ) : transactions.length === 0 ? (
            <p className="transaction-empty">
              No transactions found.
            </p>
          ) : (

            <div className="transaction-table-wrapper">

              <table className="transaction-table">

                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Type</th>
                    <th>Quantity</th>
                    <th>Previous Stock</th>
                    <th>New Stock</th>
                    <th>Reason</th>
                    <th>Performed By</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((item) => (
                    <tr key={item._id}>

                      <td>
                        {item.product?.name || "—"}
                      </td>

                      <td>
                        <span
                          className={
                            item.type === "IN"
                              ? "stock-type-in"
                              : "stock-type-out"
                          }
                        >
                          {item.type}
                        </span>
                      </td>

                      <td>{item.quantity}</td>
                      <td>{item.previousQuantity}</td>
                      <td>{item.newQuantity}</td>
                      <td>{item.reason || "—"}</td>

                      <td>
                        {item.performedBy?.name || "—"}
                      </td>

                      <td>
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleString()
                          : "—"}
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}

        </div>
      )}

    </div>
  );
}

export default InventoryTransactions;
