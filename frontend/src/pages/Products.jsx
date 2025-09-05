import { useEffect, useState } from "react";
import API from "../api";
import { getCurrentUser } from "../utils/auth";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [deletedProducts, setDeletedProducts] = useState([]);
  const [form, setForm] = useState({ name: "", category: "", price: "", stock: "" });
  const user = getCurrentUser();

  const fetchProducts = async () => {
    try {
      const res = await API.get("/products");
      setProducts(res.data.data || res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDeletedProducts = async () => {
    try {
      const res = await API.get("/products/deleted/all");
      setDeletedProducts(res.data || []);
    } catch (err) {
      console.error("Deleted products:", err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/products", {
        name: form.name,
        category: form.category,
        price: parseFloat(form.price),
        stock: parseInt(form.stock),
      });
      setForm({ name: "", category: "", price: "", stock: "" });
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.error || "Error adding product");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await API.delete(`/products/${id}`);
      fetchProducts();
      fetchDeletedProducts();
    } catch (err) {
      alert(err.response?.data?.error || "Error deleting product");
    }
  };

  useEffect(() => {
    fetchProducts();
    if (user?.role === "admin") fetchDeletedProducts();
  }, []);

  return (
    <div style={{ maxWidth: "1000px", margin: "20px auto", padding: "20px" }}>
      <h1 style={{ textAlign: "center" }}>🛍️ Products</h1>

      {/* Admin-only Add Product */}
      {user?.role === "admin" && (
        <form
          onSubmit={handleSubmit}
          style={{
            display: "grid",
            gap: "10px",
            marginBottom: "20px",
            padding: "15px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            background: "#f9f9f9",
          }}
        >
          <h2>Add Product</h2>
          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            placeholder="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Price"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Stock"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            required
          />
          <button type="submit" style={{ padding: "10px", background: "#4caf50", border: "none", color: "#fff" }}>
            ➕ Add Product
          </button>
        </form>
      )}

      {/* Active Products List */}
      <h2>Active Products</h2>
      <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid #ddd" }}>
        <thead>
          <tr style={{ background: "#eee" }}>
            <th>Name</th>
            <th>Category</th>
            <th>Price ($)</th>
            <th>Stock</th>
            {user?.role === "admin" && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {products.length > 0 ? (
            products.map((p) => (
              <tr key={p._id}>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>{p.price}</td>
                <td>{p.stock}</td>
                {user?.role === "admin" && (
                  <td>
                    <button
                      onClick={() => handleDelete(p._id)}
                      style={{ padding: "5px 10px", background: "#e53935", color: "#fff", border: "none", borderRadius: "4px" }}
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={user?.role === "admin" ? 5 : 4} style={{ textAlign: "center", padding: "20px" }}>
                No products
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Admin-only Deleted Products List */}
      {user?.role === "admin" && (
        <>
          <h2 style={{ marginTop: "40px" }}>🗑️ Deleted Products (Audit Trail)</h2>
          <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid #ddd" }}>
            <thead>
              <tr style={{ background: "#eee" }}>
                <th>Name</th>
                <th>Category</th>
                <th>Price ($)</th>
                <th>Deleted At</th>
                <th>Deleted By</th>
              </tr>
            </thead>
            <tbody>
              {deletedProducts.length > 0 ? (
                deletedProducts.map((p) => (
                  <tr key={p._id}>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td>{p.price}</td>
                    <td>{new Date(p.deletedAt).toLocaleString()}</td>
                    <td>{p.deletedBy?.email || "Unknown"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center", padding: "20px" }}>
                    No deleted products
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}