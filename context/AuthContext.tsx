// context/AuthContext.tsx
"use client";

import AuthGuard from "@/component/auth-guard";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

export interface CurrentUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
}

interface AuthContextType {
  user: CurrentUser | null;
  setUser: (user: CurrentUser | null) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper function to normalize user data
function normalizeUser(userData: any): CurrentUser | null {
  if (!userData) return null;

  // If the user data has a nested 'user' property (API response)
  const user = userData.user || userData.data || userData;

  // Ensure all required fields exist
  if (!user.id || !user.email) {
    console.warn('Invalid user data structure:', userData);
    return null;
  }

  return {
    id: String(user.id),
    firstName: String(user.firstName || user.first_name || ''),
    lastName: String(user.lastName || user.last_name || ''),
    email: String(user.email),
    createdAt: String(user.createdAt || user.created_at || new Date().toISOString()),
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  // Custom setter that normalizes the user data
  const setUserNormalized = (userData: CurrentUser | any | null) => {
    const normalizedUser = normalizeUser(userData);
    setUser(normalizedUser);
    
    // Store normalized user in localStorage
    if (normalizedUser) {
      localStorage.setItem("user", JSON.stringify(normalizedUser));
    } else {
      localStorage.removeItem("user");
    }
  };

  // Check for existing session on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const storedUser = localStorage.getItem("user");

        if (storedUser) {
          const parsedUser = JSON.parse(storedUser);
          const normalizedUser = normalizeUser(parsedUser);
          
          if (normalizedUser) {
            setUser(normalizedUser);
          } else {
            console.warn('Stored user data is invalid, clearing...');
            localStorage.removeItem("user");
          }
        }
      } catch (error) {
        console.error("Auth check failed:", error);
        localStorage.removeItem("user");
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser: setUserNormalized,
        logout,
        isLoading,
      }}
    >
      <AuthGuard>{children}</AuthGuard>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}