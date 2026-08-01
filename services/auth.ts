import { apiFetch } from "@/lib/api";
import { UserData } from "@/data/user";

interface AuthResponse {
  success: boolean;
  message: string;
  user?: Omit<UserData, "password">;
}

export async function createUser(
  firstName: string,
  lastName: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  try {
    return await apiFetch<AuthResponse>(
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
  } catch (error) {
    console.error("Signup error:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "An error occurred during signup.",
    };
  }
}

export async function verifyUser(
  email: string,
  password: string
): Promise<AuthResponse> {
  try {
    return await apiFetch<AuthResponse>(
      "/users/login",
      {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
        }),
      }
    );
  } catch (error) {
    console.error("Login error:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "An error occurred during login.",
    };
  }
}