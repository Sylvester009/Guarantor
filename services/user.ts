import { UserData } from "@/data/user";
import { apiFetch } from "@/lib/api";

type PublicUser = Omit<UserData, "password">;

interface UsersResponse {
  success: boolean;
  users: PublicUser[];
}

interface UserResponse {
  success: boolean;
  user: PublicUser;
}

export async function getUsers(): Promise<PublicUser[]> {
  try {
    const result = await apiFetch<UsersResponse>(
      "/users"
    );

    return result.users;
  } catch (error) {
    console.error("Error retrieving users:", error);

    return [];
  }
}

export async function getUser(
  userId: string
): Promise<PublicUser | null> {
  try {
    const result = await apiFetch<UserResponse>(
      `/users/${userId}`
    );

    return result.user;
  } catch (error) {
    console.error("Error retrieving user:", error);

    return null;
  }
}