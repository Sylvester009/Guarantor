import { apiFetch } from "@/lib/api";
import { UserData } from "@/data/user";

interface AuthResponse {
  success: boolean;
  message: string;
  user?: Omit<UserData, "password">;
  data?: Omit<UserData, "password">;
}

export async function createUser(
  firstName: string,
  lastName: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  try {
    const response = await apiFetch<AuthResponse>(
      "/users/register",
      {
        method: "POST",
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          password,
        }),
      }
    );


    // Normalize response to always have 'user' property
    return {
      success: response.success,
      message: response.message || "Account created successfully",
      user: response.user || response.data,
    };
  } catch (error) {
    console.error("Signup error:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "An error occurred during signup.",
    };
  }
}

export async function verifyUser(
  email: string,
  password: string
): Promise<AuthResponse> {
  try {
    const response = await apiFetch<AuthResponse>(
      "/users/login",
      {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
        }),
      }
    );


    // Normalize response
    return {
      success: response.success,
      message: response.message || "Login successful",
      user: response.user || response.data,
    };
  } catch (error) {
    console.error("Login error:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "An error occurred during login.",
    };
  }
}