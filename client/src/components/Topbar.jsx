
import "./Topbar.css";
import { useTheme } from "../context/ThemeContext";

function Topbar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="topbar">

      <input
        type="text"
        className="topbar-search"
        placeholder="Search products, SKUs..."
        aria-label="Search products"
      />

      <div className="topbar-actions">

        <button type="button" aria-label="Notifications">
          <i className="fa-solid fa-bell"></i>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          <i className={`fa-solid ${theme === "light" ? "fa-moon" : "fa-sun"}`}></i>
        </button>

        <span className="topbar-user">Admin</span>

      </div>

    </header>
  );
}

export default Topbar;
