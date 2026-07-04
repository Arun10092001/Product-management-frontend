import React, { useState, useEffect, useCallback } from "react";
import "./App.css";
import ProductForm from "./Components/ProductForm";
import ProductList from "./Components/ProductList";
import Login from "./Components/Login";
import Register from "./Components/Register";
import {
  fetchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  fetchCategories,
} from "./api";

const App = () => {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [categoryIdFilter, setCategoryIdFilter] = useState("");
  const [categories, setCategories] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [role, setRole] = useState(localStorage.getItem("role") || null);
  const [authView, setAuthView] = useState(
    localStorage.getItem("role") ? "products" : "login",
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const PAGE_SIZE = 9;

  useEffect(() => {
    const initCats = async () => {
      try {
        const cats = await fetchCategories();
        setCategories(cats);
      } catch (error) {
        console.error("Failed to load categories", error);
      }
    };
    initCats();
  }, []);

  const loadProducts = useCallback(
    async (
      currentSearch = search,
      currentSortBy = sortBy,
      currentCategoryId = categoryIdFilter,
      page = currentPage,
    ) => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchProducts(
          currentSearch,
          currentSortBy,
          currentCategoryId,
          page,
          PAGE_SIZE,
        );
        const totalItems = data?.total || 0;
        const totalPagesValue = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
        setProducts(data?.items || []);
        setTotalPages(totalPagesValue);
        setCurrentPage((prevPage) =>
          prevPage > totalPagesValue ? totalPagesValue : prevPage,
        );
      } catch (error) {
        console.error("Failed to fetch products", error);
        setError("Failed to load products. Ensure the backend is running.");
      } finally {
        setIsLoading(false);
      }
    },
    [search, sortBy, categoryIdFilter, currentPage],
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, sortBy, categoryIdFilter]);

  useEffect(() => {
    if (!role) return;
    const delayDebounceFn = setTimeout(() => {
      loadProducts(search, sortBy, categoryIdFilter, currentPage);
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [role, search, sortBy, categoryIdFilter, currentPage, loadProducts]);

  const handleLoginSuccess = async (userRole) => {
    setRole(userRole);
    setAuthView("products");
    setError(null);
    setCurrentPage(1);
    await loadProducts("", "", "", 1);
  };

  const handleRegistered = async (userRole) => {
    setRole(userRole);
    setAuthView("products");
    setError(null);
    setCurrentPage(1);
    await loadProducts("", "", "", 1);
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("role");
    setRole(null);
    setAuthView("login");
    setProducts([]);
    setSearch("");
    setSortBy("");
    setCategoryIdFilter("");
    setCurrentPage(1);
  };

  const handleSaveProduct = async (productData) => {
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, productData);
        setEditingProduct(null);
      } else {
        await createProduct(productData);
      }
      setIsFormOpen(false);
      await loadProducts(search, sortBy, categoryIdFilter, currentPage);
    } catch (error) {
      console.error("Failed to save product", error);
      setError("Failed to save product.");
    }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteClick = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteProduct(id);
        await loadProducts(search, sortBy, categoryIdFilter, currentPage);
      } catch (error) {
        console.error("Failed to delete product", error);
        setError("Failed to delete product.");
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setIsFormOpen(false);
  };

  const toggleForm = () => {
    if (isFormOpen) {
      setIsFormOpen(false);
      setEditingProduct(null);
    } else {
      setIsFormOpen(true);
    }
  };

  const pageNumbers = Array.from(
    { length: totalPages },
    (_, index) => index + 1,
  );

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Product Management</h1>
        <nav className="navbar">
          {role ? (
            <div className="nav-items">
              {role === "admin" ? "Home Products Categories" : "Home Products"}
              <button onClick={handleLogout}>Logout</button>
            </div>
          ) : null}
        </nav>
      </header>
      <main className="app-main">
        {error && <div className="error-message">{error}</div>}

        {!role ? (
          <div className="auth-page">
            <div className="auth-card auth-card-large">
              <div className="auth-card-header">
                <h2>
                  {authView === "login"
                    ? "Welcome Back"
                    : "Create Your Account"}
                </h2>
                <p>
                  {authView === "login"
                    ? "Login to continue and view your products."
                    : "Register first to access the product dashboard."}
                </p>
              </div>
              {authView === "login" ? (
                <Login
                  onLoginSuccess={handleLoginSuccess}
                  onSwitchToRegister={() => setAuthView("register")}
                />
              ) : (
                <Register
                  onRegistered={handleRegistered}
                  onSwitchToLogin={() => setAuthView("login")}
                />
              )}
            </div>
          </div>
        ) : (
          <>
            {role === "admin" && (
              <div className="form-toggle-row" style={{ marginBottom: "16px" }}>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={toggleForm}
                  style={{ padding: "0.75rem 1.25rem" }}
                >
                  {isFormOpen ? "✕ Close Form" : "➕ Add New Product"}
                </button>
              </div>
            )}

            <ProductForm
              onSave={handleSaveProduct}
              initialData={editingProduct}
              onCancel={handleCancelEdit}
              categories={categories}
              isOpen={isFormOpen}
            />

            <div className="product-section-header">
              <h2>Products</h2>
              <span className="product-count">{products.length} Items</span>
            </div>

            <div
              className="filters-container"
              style={{ display: "flex", gap: "10px", marginBottom: "20px" }}
            >
              <input
                className="search-input"
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ flex: 1 }}
              />
              <select
                className="compact-select"
                value={categoryIdFilter}
                onChange={(e) => setCategoryIdFilter(e.target.value)}
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                className="compact-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="">Sort By...</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A to Z</option>
                <option value="name_desc">Name: Z to A</option>
              </select>
            </div>

            <ProductList
              products={products}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
              isLoading={isLoading}
              isAdmin={role === "admin"}
            />

            {!isLoading && totalPages > 1 && (
              <div className="pagination-bar">
                <button
                  type="button"
                  className="pagination-btn"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={currentPage === 1}
                >
                  ← Previous
                </button>

                <div className="pagination-pages">
                  {pageNumbers.map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={`pagination-page ${currentPage === page ? "active" : ""}`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="pagination-btn"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default App;
