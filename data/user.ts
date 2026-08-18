export interface UserData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  createdAt?: string;
  creator?: string;
  counterparty?: string;
}

export interface UserProps {
  user?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    createdAt?: string;
  };
}