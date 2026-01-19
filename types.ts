
export enum UserRole {
  ADMIN = 'System Administrator',
  USER = 'Normal User',
  STORE_OWNER = 'Store Owner'
}

export interface User {
  id: string;
  name: string;
  email: string;
  address: string;
  role: UserRole;
  password?: string;
  storeId?: string; // Only for Store Owners
}

export interface Store {
  id: string;
  name: string;
  email: string;
  address: string;
}

export interface Rating {
  id: string;
  userId: string;
  storeId: string;
  value: number; // 1-5
  timestamp: number;
}

export interface AppData {
  users: User[];
  stores: Store[];
  ratings: Rating[];
}
