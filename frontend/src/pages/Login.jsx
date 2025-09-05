import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [remember, setRemember] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/auth/login", { ...form, remember });

      // Always save access token
      login(res.data.accessToken);

      // Only save refreshToken if "remember" is checked
      if (remember && res.data.refreshToken) {
        localStorage.setItem("refreshToken", res.data.refreshToken);
      } else {
        localStorage.removeItem("refreshToken"); // clear if not selected
      }

      alert("Login successful!");
      navigate("/products");
    } catch (err) {
      alert(err.response?.data?.error || "Login failed");
    }
  };

  return (
    <form onSubmit={handleLogin}>
      <h2>Login</h2>
      <input
        type="email"
        placeholder="Email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        required
      />

      <label style={{ display: "block", margin: "10px 0" }}>
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
        />{" "}
        Remember Me
      </label>

      <button type="submit">Login</button>
    </form>
  );
}