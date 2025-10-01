export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'owner';
}

export interface Property {
  _id: string;
  title: string;
  description: string;
  price: number;
  location: string;
  type: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  images: string[];
  owner: User;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
  role: 'user' | 'owner';
}

export interface LoginData {
  email: string;
  password: string;
}