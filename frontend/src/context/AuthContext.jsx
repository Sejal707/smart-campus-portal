import { createContext, useContext, useEffect, useState } from "react";

import api, { AUTH_STORAGE_KEY } from "../api/axios";


const AuthContext = createContext(null);


function readStoredAuth() {
  const storedValue = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!storedValue) {
    return { token: "", user: null, role: "" };
  }

  try {
    const parsed = JSON.parse(storedValue);
    return {
      token: parsed?.token || "",
      user: parsed?.user || null,
      role: parsed?.role || parsed?.user?.role || ""
    };
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return { token: "", user: null, role: "" };
  }
}


export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(readStoredAuth);
  const [loading, setLoading] = useState(() => Boolean(readStoredAuth().token));

  const persistAuth = (nextState) => {
    setAuthState(nextState);
    if (nextState?.token) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextState));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  };

  const logout = () => {
    persistAuth({ token: "", user: null, role: "" });
    setLoading(false);
  };

  const refreshUser = async () => {
    if (!authState.token) {
      setLoading(false);
      return null;
    }

    try {
      const response = await api.get("/api/auth/me");
      const nextState = {
        token: authState.token,
        user: response.data.data,
        role: response.data.data.role
      };
      persistAuth(nextState);
      return response.data.data;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password, role) => {
    const response = await api.post("/api/auth/login", { email, password, role });
    const nextState = {
      token: response.data.data.token,
      user: response.data.data.user,
      role: response.data.data.user.role
    };
    persistAuth(nextState);
    setLoading(false);
    return response.data.data.user;
  };

  const signup = async (formData) => {
    const response = await api.post("/api/auth/signup", formData);
    const nextState = {
      token: response.data.data.token,
      user: response.data.data.user,
      role: response.data.data.user.role
    };
    persistAuth(nextState);
    setLoading(false);
    return response.data.data.user;
  };

  useEffect(() => {
    if (authState.token) {
      refreshUser();
    } else {
      setLoading(false);
    }
  }, []);

  const value = {
    user: authState.user,
    token: authState.token,
    role: authState.role,
    loading,
    isAuthenticated: Boolean(authState.token),
    login,
    signup,
    logout,
    refreshUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}


export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return context;
}
