
import { useEffect, useState } from "react";
import { Plus, Tags, Trash2 } from "lucide-react";
import API from "../services/api";
import "./Category.css";

function Category() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await API.get("/categories");
      setCategories(response.data.data || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadCategories = async () => {
      try {
        const response = await API.get("/categories");
        if (active) {
          setCategories(response.data.data || []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load categories."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadCategories();
    return () => {
      active = false;
    };
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Please enter a category name.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await API.post("/categories", {
        name: name.trim(),
      });

      setName("");
      setLoading(true);
      await fetchCategories();
      alert("Category added successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to add category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this category?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/categories/${id}`);
      setCategories((prev) =>
        prev.filter((item) => item._id !== id)
      );
      alert("Category deleted successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete category."
      );
    }
  };

  return (
    <div className="category-page">
      <div className="category-heading">
        <div>
          <h1>Categories</h1>
          <p>Organize and manage your product categories.</p>
        </div>
      </div>

      <div className="category-add-panel">
        <h3>Add New Category</h3>

        <form onSubmit={handleAddCategory}>
          <input
            type="text"
            placeholder="Enter category name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <button type="submit" disabled={saving}>
            <Plus size={18} />
            {saving ? "Adding..." : "Add Category"}
          </button>
        </form>

        {error && <p className="category-error">{error}</p>}
      </div>

      <div className="category-list-panel">
        <div className="category-list-heading">
          <h3>All Categories</h3>
          <span>{categories.length} Categories</span>
        </div>

        {loading ? (
          <p className="category-message">Loading categories...</p>
        ) : categories.length === 0 ? (
          <div className="category-empty">
            <Tags size={36} />
            <h3>No categories found</h3>
            <p>Add your first category above.</p>
          </div>
        ) : (
          <div className="category-list">
            {categories.map((item) => (
              <div className="category-item" key={item._id}>
                <div className="category-item-info">
                  <Tags size={20} />
                  <span>{item.name}</span>
                </div>

                <button
                  type="button"
                  title="Delete Category"
                  onClick={() => handleDeleteCategory(item._id)}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Category;
