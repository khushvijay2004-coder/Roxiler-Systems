
import React, { useState, useEffect, useCallback } from 'react';
import { User, AppData, UserRole, Store, Rating } from './types';
import { getStorageData, saveStorageData } from './store';
import { AuthView } from './components/Auth';
import { AdminDashboard } from './components/AdminDashboard';
import { UserDashboard } from './components/UserDashboard';
import { StoreOwnerDashboard } from './components/StoreOwnerDashboard';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [data, setData] = useState<AppData>(getStorageData());
  const [isRegistering, setIsRegistering] = useState(false);

  // Sync state with storage
  useEffect(() => {
    saveStorageData(data);
  }, [data]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const handleUpdateData = (newData: Partial<AppData>) => {
    setData(prev => ({ ...prev, ...newData }));
  };

  const updateProfile = (updatedUser: User) => {
    setData(prev => {
      const newUsers = prev.users.map(u => u.id === updatedUser.id ? updatedUser : u);
      if (currentUser?.id === updatedUser.id) {
        setCurrentUser(updatedUser);
      }
      return { ...prev, users: newUsers };
    });
  };

  if (!currentUser) {
    return (
      <AuthView 
        isRegistering={isRegistering} 
        onToggle={() => setIsRegistering(!isRegistering)} 
        onLogin={handleLogin}
        users={data.users}
        onRegister={(newUser) => {
          setData(prev => ({ ...prev, users: [...prev.users, newUser] }));
          setCurrentUser(newUser);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <i className="fa-solid fa-star text-indigo-600 text-2xl"></i>
              <span className="font-bold text-xl tracking-tight">StoreRating</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold">{currentUser.name}</p>
                <p className="text-xs text-slate-500">{currentUser.role}</p>
              </div>
              <button 
                onClick={handleLogout}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentUser.role === UserRole.ADMIN && (
          <AdminDashboard 
            data={data} 
            onUpdate={handleUpdateData} 
            currentUser={currentUser}
          />
        )}
        {currentUser.role === UserRole.USER && (
          <UserDashboard 
            data={data} 
            onUpdate={handleUpdateData} 
            currentUser={currentUser}
            onUpdateProfile={updateProfile}
          />
        )}
        {currentUser.role === UserRole.STORE_OWNER && (
          <StoreOwnerDashboard 
            data={data} 
            currentUser={currentUser}
            onUpdateProfile={updateProfile}
          />
        )}
      </main>
    </div>
  );
};

export default App;
