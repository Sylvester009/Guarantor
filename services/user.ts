import { UserData } from "@/data/user";

export function getUser() {
    try {
        const user = localStorage.getItem("currentUser");

        return user ? JSON.parse(user) : null;
    } catch {
        return null;
    }
}

export function getUsers(): UserData[] {
  try {
    const users = localStorage.getItem("users");

    return users ? JSON.parse(users) : [];
  } catch (error) {
    console.error("Error retrieving users:", error);
    return [];
  }
}