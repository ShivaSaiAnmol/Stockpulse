
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import "./AddProduct.css";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: "",
    description: "",
    purchasePrice: "",
    sellingPrice: "",
    minStockLevel: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [productRes, categoryRes] = await Promise.all([
          API.get(`/products/${id}`),
          API.get("/categories"),
        ]);

        const product = productRes.data.data;

        setCategories(categoryRes.data.data || []);
        setForm({
          name: product.name || "",
          sku: product.sku || "",
          category: product.category?._id || product.category || "",
          description: product.description || "",
          purchasePrice: product.purchasePrice ?? "",
          sellingPrice: product.sellingPrice ?? "",
          minStockLevel: product.minStockLevel ?? "",
        });
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load product.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      await API.put(`/products/${id}`, {
        ...form,
        purchasePrice: Number(form.purchasePrice),
        sellingPrice: Number(form.sellingPrice),
        minStockLevel: Number(form.minStockLevel),
      });

      alert("Product updated successfully!");
      navigate("/products");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update product.");
      setLoading(false);
    }
  };

  if (loading) return <p>Loading product...</p>;

  return (
    <div className="add-product-page">
      <h1>Edit Product</h1>
      <p className="form-subtitle">Update your product details.</p>

      <form className="product-form" onSubmit={handleSubmit}>
        {[
          ["name", "Product Name"],
          ["sku", "SKU"],
          ["purchasePrice", "Purchase Price"],
          ["sellingPrice", "Selling Price"],
          ["minStockLevel", "Minimum Stock Level"],
        ].map(([name, label]) => (
          <div className="form-group" key={name}>
            <label>{label}</label>
            <input
              name={name}
              type={name.includes("Price") || name === "minStockLevel" ? "number" : "text"}
              min={name.includes("Price") || name === "minStockLevel" ? "0" : undefined}
              step={name.includes("Price") ? "0.01" : "1"}
              value={form[name]}
              onChange={handleChange}
              required
            />
          </div>
        ))}

        <div className="form-group">
          <label>Category</label>
          <select name="category" value={form.category} onChange={handleChange} required>
            <option value="">Select Category</option>
            {categories.map((item) => (
              <option key={item._id} value={item._id}>{item.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} />
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <button type="button" onClick={() => navigate("/products")}>Cancel</button>
          <button type="submit" disabled={loading}>Update Product</button>
        </div>
      </form>
    </div>
  );
}

export default EditProduct;
