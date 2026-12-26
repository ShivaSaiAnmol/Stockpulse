
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import "./AddProduct.css";

function AddProduct() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: "",
    description: "",
    purchasePrice: "",
    sellingPrice: "",
    quantity: "",
    minStockLevel: "",
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await API.get("/categories");
        setCategories(response.data.data || []);
      } catch (err) {
        setError("Unable to load categories.");
      }
    };

    fetchCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const productData = {
  ...form,
  purchasePrice: Number(form.purchasePrice),
  sellingPrice: Number(form.sellingPrice),
  quantity: Number(form.quantity),
  minStockLevel: Number(form.minStockLevel),
};

console.log("Product data:", productData);

await API.post("/products", productData);
      alert("Product added successfully!");
      navigate("/products");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add product."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product-page">
      <h1>Add Product</h1>
      <p className="form-subtitle">Add a new product to your inventory.</p>

      <form className="product-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Product Name</label>
          <input name="name" value={form.name} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>SKU</label>
          <input name="sku" value={form.sku} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Category</label>
          <select name="category" value={form.category} onChange={handleChange} required>
            <option value="">Select Category</option>
            {categories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label>Purchase Price</label>
          <input type="number" min="0" step="0.01" name="purchasePrice" value={form.purchasePrice} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Selling Price</label>
          <input type="number" min="0" step="0.01" name="sellingPrice" value={form.sellingPrice} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Quantity</label>
          <input type="number" min="0" step="1" name="quantity" value={form.quantity} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Minimum Stock Level</label>
          <input type="number" min="0" step="1" name="minStockLevel" value={form.minStockLevel} onChange={handleChange} required />
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <button type="button" onClick={() => navigate("/products")}>
            Cancel
          </button>

          <button type="submit" disabled={loading}>
            {loading ? "Adding..." : "Add Product"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddProduct;
