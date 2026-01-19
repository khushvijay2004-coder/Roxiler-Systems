
import { AppData, UserRole, User, Store, Rating } from './types';

const STORAGE_KEY = 'store_rating_app_data';

const initialData: AppData = {
  users: [
    {
      id: '1',
      name: 'System Administrator Account',
      email: 'admin@example.com',
      address: 'Central Data Center, Silicon Valley, CA 94025',
      role: UserRole.ADMIN,
      password: 'AdminPassword123!'
    },
    {
      id: '2',
      name: 'John Doe The Normal User Test',
      email: 'user@example.com',
      address: '123 Test Street, New York, NY 10001',
      role: UserRole.USER,
      password: 'UserPassword123!'
    },
    {
      id: '3',
      name: 'Best Coffee Shop Owner Account',
      email: 'owner@example.com',
      address: '789 Main Blvd, Seattle, WA 98101',
      role: UserRole.STORE_OWNER,
      password: 'OwnerPassword123!',
      storeId: 's1'
    }
  ],
  stores: [
    { id: 's1', name: 'Best Coffee Shop In Town', email: 'contact@bestcoffee.com', address: '789 Main Blvd, Seattle, WA 98101' },
    { id: 's2', name: 'Tech Gadgets International', email: 'sales@techgadgets.com', address: '456 Tech Ave, San Francisco, CA 94105' }
  ],
  ratings: [
    { id: 'r1', userId: '2', storeId: 's1', value: 5, timestamp: Date.now() }
  ]
};

export const getStorageData = (): AppData => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
    return initialData;
  }
  return JSON.parse(data);
};

export const saveStorageData = (data: AppData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};
