
import React, { useState, useMemo } from 'react';
import { AppData, User, Store, Rating } from '../types';
import { calculateAverageRating, sortData, validatePassword } from '../utils';

interface UserDashboardProps {
  data: AppData;
  onUpdate: (newData: Partial<AppData>) => void;
  currentUser: User;
  onUpdateProfile: (user: User) => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ data, onUpdate, currentUser, onUpdateProfile }) => {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<'name' | 'rating'>('name');
  const [isChangingPass, setIsChangingPass] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  const filteredStores = useMemo(() => {
    let stores = data.stores.filter(s => 
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.address.toLowerCase().includes(search.toLowerCase())
    );

    // Add rating info to stores for sorting
    const storesWithRating = stores.map(s => {
      const ratings = data.ratings.filter(r => r.storeId === s.id);
      return {
        ...s,
        avgRating: calculateAverageRating(ratings.map(r => r.value)),
        totalRatings: ratings.length,
        userRating: data.ratings.find(r => r.storeId === s.id && r.userId === currentUser.id)
      };
    });

    if (sortField === 'name') {
      return sortData(storesWithRating, 'name', 'asc');
    } else {
      return [...storesWithRating].sort((a, b) => b.avgRating - a.avgRating);
    }
  }, [data.stores, data.ratings, search, sortField, currentUser.id]);

  const handleRate = (storeId: string, value: number) => {
    const existingRating = data.ratings.find(r => r.storeId === storeId && r.userId === currentUser.id);
    let newRatings;
    if (existingRating) {
      newRatings = data.ratings.map(r => r.id === existingRating.id ? { ...r, value, timestamp: Date.now() } : r);
    } else {
      const newRating: Rating = {
        id: Math.random().toString(36).substr(2, 9),
        storeId,
        userId: currentUser.id,
        value,
        timestamp: Date.now()
      };
      newRatings = [...data.ratings, newRating];
    }
    onUpdate({ ratings: newRatings });
  };

  const handlePasswordChange = () => {
    if (!validatePassword(newPassword)) {
      alert("Password must be 8-16 characters with at least one uppercase and one special character.");
      return;
    }
    onUpdateProfile({ ...currentUser, password: newPassword });
    setIsChangingPass(false);
    setNewPassword('');
    alert("Password updated successfully!");
  };

  return (
    <div className="space-y-6">
      {/* Search & Profile header */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <i className="fa-solid fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
          <input 
            type="text"
            placeholder="Search stores by name or address..."
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl shadow-sm outline-none focus:ring-2 focus:ring-indigo-100"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={() => setIsChangingPass(true)}
            className="px-4 py-2 text-indigo-600 bg-white border border-indigo-200 rounded-lg hover:bg-indigo-50 font-medium transition-colors"
          >
            Update Password
          </button>
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button 
              onClick={() => setSortField('name')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold ${sortField === 'name' ? 'bg-white shadow-sm' : 'text-slate-500'}`}
            >
              Name
            </button>
            <button 
              onClick={() => setSortField('rating')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold ${sortField === 'rating' ? 'bg-white shadow-sm' : 'text-slate-500'}`}
            >
              Rating
            </button>
          </div>
        </div>
      </div>

      {/* Store Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStores.map(store => (
          <div key={store.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="h-32 bg-indigo-50 flex items-center justify-center">
              <i className="fa-solid fa-store text-5xl text-indigo-200"></i>
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <h3 className="text-lg font-bold text-slate-900 mb-1">{store.name}</h3>
              <p className="text-slate-500 text-sm mb-4 line-clamp-2">{store.address}</p>
              
              <div className="mt-auto space-y-4">
                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Overall Rating</p>
                    <div className="flex items-center gap-1 text-amber-500">
                      <i className="fa-solid fa-star"></i>
                      <span className="font-bold text-lg">{store.avgRating.toFixed(1)}</span>
                      <span className="text-slate-400 font-normal text-xs">({store.totalRatings})</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Your Rating</p>
                    <div className="flex items-center gap-1 text-indigo-600">
                      <i className="fa-solid fa-star"></i>
                      <span className="font-bold text-lg">{store.userRating?.value || '—'}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-3">
                  <p className="text-center text-xs text-slate-500 mb-2 font-medium">
                    {store.userRating ? 'Modify your rating' : 'Submit a rating'}
                  </p>
                  <div className="flex justify-center gap-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        onClick={() => handleRate(store.id, star)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                          (store.userRating?.value || 0) >= star 
                            ? 'bg-amber-400 text-white' 
                            : 'bg-white text-slate-300 hover:text-amber-300'
                        }`}
                      >
                        <i className="fa-solid fa-star text-sm"></i>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Password Modal */}
      {isChangingPass && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6">
              <h3 className="font-bold text-lg mb-4">Update Password</h3>
              <input 
                type="password"
                placeholder="New Password"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-100"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
              />
              <p className="text-xs text-slate-500 mt-2">8-16 chars, 1 uppercase, 1 special char</p>
              
              <div className="flex gap-3 mt-6">
                <button 
                  onClick={() => setIsChangingPass(false)}
                  className="flex-1 py-2 text-slate-600 font-medium"
                >
                  Cancel
                </button>
                <button 
                  onClick={handlePasswordChange}
                  className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-md"
                >
                  Update
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
