import { useEffect, useState } from "react";
import API from "../api";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState(1);

  // 🟢 Fetch products and orders
  const fetchOrders = async () => {
    try {
      const res = await API.get("/orders");
      setOrders(res.data || []);
    } catch (err) {
      console.error(err);
      setOrders([]);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await API.get("/products");
      // handle array or {data: []}
      const data = Array.isArray(res.data) ? res.data : res.data.data;
      setProducts(data || []);
    } catch (err) {
      console.error(err);
      setProducts([]);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchProducts();
  }, []);

  // 🟢 Place new order
  const handleOrder = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return alert("Select a product");

    try {
      await API.post("/orders", {
        items: [{ productId: selectedProduct, quantity: parseInt(quantity) }]
      });
      alert("Order placed!");
      setQuantity(1);
      setSelectedProduct("");
      fetchOrders();
      fetchProducts(); // refresh stock
    } catch (err) {
      console.error(err);
      alert("Could not place order, maybe out of stock?");
    }
  };

  return (
    <div style={{ maxWidth: "900px", margin: "20px auto", padding: "20px" }}>
      <h1>🛒 My Orders</h1>

      {/* Place Order */}
      <form
        onSubmit={handleOrder}
        style={{
          display: "grid",
          gap: "10px",
          marginBottom: "20px",
          padding: "15px",
          border: "1px solid #ddd",
          borderRadius: "8px",
          background: "#f9f9f9"
        }}
      >
        <h2>Place Order</h2>
        <select
          value={selectedProduct}
          onChange={(e) => setSelectedProduct(e.target.value)}
          required
        >
          <option value="">-- Select a Product --</option>
          {products.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name} (${p.price}) | Stock: {p.stock}
            </option>
          ))}
        </select>

        <input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          min="1"
          required
        />

        <button
          type="submit"
          style={{
            padding: "10px",
            borderRadius: "6px",
            border: "none",
            background: "#2196F3",
            color: "#fff",
            cursor: "pointer"
          }}
        >
          🛍️ Place Order
        </button>
      </form>

      {/* List of Orders */}
      <h2>Your Orders</h2>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          border: "1px solid #ddd"
        }}
      >
        <thead>
          <tr style={{ background: "#eee" }}>
            <th style={thStyle}>#</th>
            <th style={thStyle}>Product</th>
            <th style={thStyle}>Qty</th>
            <th style={thStyle}>Unit Price</th>
            <th style={thStyle}>Total</th>
            <th style={thStyle}>Date</th>
          </tr>
        </thead>
        <tbody>
          {Array.isArray(orders) && orders.length ? (
            orders.map((o, idx) =>
              o.items.map((i, subIdx) => (
                <tr key={idx + "-" + subIdx}>
                  <td style={tdStyle}>{idx + 1}</td>
                  <td style={tdStyle}>{i.productId?.name || "Deleted Product"}</td>
                  <td style={tdStyle}>{i.quantity}</td>
                  <td style={tdStyle}>${i.price}</td>
                  <td style={tdStyle}>${i.price * i.quantity}</td>
                  <td style={tdStyle}>
                    {new Date(o.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))
            )
          ) : (
            <tr>
              <td colSpan="6" style={{ textAlign: "center", padding: "20px" }}>
                No orders yet
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

const thStyle = {
  padding: "12px",
  border: "1px solid #ddd",
  textAlign: "left"
};

const tdStyle = {
  padding: "10px",
  border: "1px solid #ddd"
};