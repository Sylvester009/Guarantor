export interface UserData {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    createdAt: string;
}

export interface UserProps {
  user: UserData | null;
}

