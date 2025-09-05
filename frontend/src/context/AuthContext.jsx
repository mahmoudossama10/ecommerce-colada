import { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const loadUserFromToken = () => {
    const token = localStorage.getItem("token");
    if (!token) return null;

    try {
      const decoded = jwtDecode(token);

      // Check expiry
      if (decoded.exp * 1000 < Date.now()) {
        // Token expired
        localStorage.removeItem("token");
        return null;
      }
      return decoded;
    } catch (err) {
      return null;
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const decoded = loadUserFromToken();
      if (!decoded) {
        logout();
        window.location.href = "/login"; // redirect immediately if expired
      }
    }, 60 * 1000); // check every 60s

    return () => clearInterval(interval);
  }, []);

  // login method
  const login = (accessToken) => {
    localStorage.setItem("token", accessToken);
    const decoded = jwtDecode(accessToken);
    setUser(decoded);
  };

  // logout method
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);