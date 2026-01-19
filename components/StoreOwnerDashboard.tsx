
import React, { useState } from 'react';
import { AppData, User, Store, Rating } from '../types';
import { calculateAverageRating, validatePassword } from '../utils';

interface StoreOwnerDashboardProps {
  data: AppData;
  currentUser: User;
  onUpdateProfile: (user: User) => void;
}

export const StoreOwnerDashboard: React.FC<StoreOwnerDashboardProps> = ({ data, currentUser, onUpdateProfile }) => {
  const [isChangingPass, setIsChangingPass] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  const store = data.stores.find(s => s.id === currentUser.storeId);
  const storeRatings = data.ratings.filter(r => r.storeId === currentUser.storeId);
  const avgRating = calculateAverageRating(storeRatings.map(r => r.value));

  const ratingsWithUsers = storeRatings.map(rating => {
    const user = data.users.find(u => u.id === rating.userId);
    return { ...rating, userName: user?.name || 'Unknown User' };
  });

  const handlePasswordChange = () => {
    if (!validatePassword(newPassword)) {
      alert("Validation failed for password rules.");
      return;
    }
    onUpdateProfile({ ...currentUser, password: newPassword });
    setIsChangingPass(false);
    setNewPassword('');
    alert("Password updated!");
  };

  if (!store) return <div className="text-center py-20">Store not found for this account.</div>;

  return (
    <div className="space-y-8">
      {/* Header Profile Section */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 border border-amber-100">
            <i className="fa-solid fa-shop text-4xl"></i>
          </div>
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900">{store.name}</h2>
            <p className="text-slate-500">{store.address}</p>
            <div className="flex gap-4 mt-2">
              <span className="text-sm font-semibold flex items-center gap-1 text-slate-700">
                <i className="fa-solid fa-envelope text-slate-400"></i> {store.email}
              </span>
            </div>
          </div>
        </div>
        <button 
          onClick={() => setIsChangingPass(true)}
          className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
        >
          Account Security
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Rating Metrics */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Store Performance</h3>
            <div className="flex flex-col items-center py-4">
              <p className="text-6xl font-black text-slate-900">{avgRating.toFixed(1)}</p>
              <div className="flex gap-1 text-amber-400 text-2xl my-3">
                {[1, 2, 3, 4, 5].map(star => (
                  <i key={star} className={`fa-solid fa-star ${Math.round(avgRating) >= star ? '' : 'text-slate-100'}`}></i>
                ))}
              </div>
              <p className="text-slate-500 font-medium">Based on {storeRatings.length} customer reviews</p>
            </div>
          </div>

          <div className="bg-indigo-600 p-6 rounded-2xl shadow-xl shadow-indigo-100 text-white">
            <i className="fa-solid fa-quote-left text-3xl opacity-20 mb-2"></i>
            <p className="font-medium text-lg leading-relaxed">
              "Customer feedback is the compass that guides your store towards excellence."
            </p>
            <div className="mt-4 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20"></div>
              <span className="text-sm font-bold opacity-80">Store Success Team</span>
            </div>
          </div>
        </div>

        {/* Recent Reviews Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h3 className="font-bold text-lg text-slate-900">Recent Ratings</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Customer Name</th>
                  <th className="px-6 py-4">Rating Given</th>
                  <th className="px-6 py-4 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ratingsWithUsers.length > 0 ? (
                  ratingsWithUsers.map(rating => (
                    <tr key={rating.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-xs uppercase">
                            {rating.userName.charAt(0)}
                          </div>
                          <span className="text-sm font-semibold text-slate-700">{rating.userName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-1 text-amber-400">
                          {[1,2,3,4,5].map(s => (
                            <i key={s} className={`fa-solid fa-star text-xs ${rating.value >= s ? '' : 'text-slate-100'}`}></i>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right text-xs text-slate-400">
                        {new Date(rating.timestamp).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-12 text-center text-slate-400 italic">No ratings submitted yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Password Modal */}
      {isChangingPass && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6">
              <h3 className="font-bold text-lg mb-4">Update Store Owner Password</h3>
              <input 
                type="password"
                placeholder="New Password"
                className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-amber-100"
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
                  className="flex-1 py-2 bg-amber-500 text-white rounded-lg font-bold hover:bg-amber-600 shadow-md"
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
