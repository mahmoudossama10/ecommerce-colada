import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Products from "./pages/Products";
import Orders from "./pages/Orders";
import Analytics from "./pages/Analytics";
import ProtectedRoute from "./components/ProtectedRoute";
import { logoutAPI } from "./utils/auth";

function App() {
  const { user, logout } = useAuth();   // 👈 reactive state now

  return (
    <BrowserRouter>
      <nav style={{ padding: "10px", background: "#eee", display: "flex", justifyContent: "space-between" }}>
        <div>
          <Link to="/products">Products</Link> |{" "}
          <Link to="/orders">Orders</Link>{" "}
          {/* Only show Analytics if admin */}
          {(user?.role === "admin" || user?.role === "manager") && (
            <>| <Link to="/analytics">Analytics</Link></>
          )}
        </div>
        <div>
          {user ? (
            <>
              <span style={{ marginRight: "12px" }}>
                Logged in as <strong>{user.role}</strong>
              </span>
              <button
                onClick={logoutAPI}
                style={{
                  padding: "5px 10px",
                  border: "none",
                  borderRadius: "4px",
                  backgroundColor: "#e53935",
                  color: "white",
                  cursor: "pointer"
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link> |{" "}
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <Products />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <Analytics />
            </ProtectedRoute>
          }
        />

        {/* Default route → goes to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;