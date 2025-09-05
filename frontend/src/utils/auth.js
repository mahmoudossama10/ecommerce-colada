import { jwtDecode } from "jwt-decode";
import API from "../api";

export function getCurrentUser() {
  try {
    const token = localStorage.getItem("token");
    if (!token) return null;
    const decoded = jwtDecode(token);
    return decoded; // contains { userId, role, iat, exp }
  } catch (err) {
    return null;
  }
}

export function logout() {
  localStorage.removeItem("token");
  window.location.href = "/login"; // force navigation
}

export async function logoutAPI() {
  try {
    const refreshToken = localStorage.getItem("refreshToken");
    if (refreshToken) {
      await API.post("/auth/logout", { refreshToken });
    }
  } catch (err) {
    console.error("Logout error:", err.message);
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    window.location.href = "/login"; // force redirect
  }
}