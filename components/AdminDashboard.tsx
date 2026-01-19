
import React, { useState, useMemo } from 'react';
import { AppData, User, UserRole, Store } from '../types';
import { calculateAverageRating, sortData, validateEmail, validatePassword, validateName, validateAddress } from '../utils';

interface AdminDashboardProps {
  data: AppData;
  onUpdate: (newData: Partial<AppData>) => void;
  currentUser: User;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ data, onUpdate, currentUser }) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'stores'>('stats');
  const [filter, setFilter] = useState('');
  const [sortField, setSortField] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'user' | 'store'>('user');
  const [selectedEntity, setSelectedEntity] = useState<any>(null);

  const stats = {
    totalUsers: data.users.length,
    totalStores: data.stores.length,
    totalRatings: data.ratings.length
  };

  const filteredUsers = useMemo(() => {
    let users = data.users.filter(u => 
      u.name.toLowerCase().includes(filter.toLowerCase()) ||
      u.email.toLowerCase().includes(filter.toLowerCase()) ||
      u.address.toLowerCase().includes(filter.toLowerCase()) ||
      u.role.toLowerCase().includes(filter.toLowerCase())
    );
    // Fix: Explicitly provide User generic to sortData to prevent inference from defaulting to 'never'
    return sortData<User>(users, sortField as any, sortDirection);
  }, [data.users, filter, sortField, sortDirection]);

  const filteredStores = useMemo(() => {
    let stores = data.stores.filter(s => 
      s.name.toLowerCase().includes(filter.toLowerCase()) ||
      s.address.toLowerCase().includes(filter.toLowerCase()) ||
      s.email.toLowerCase().includes(filter.toLowerCase())
    );
    // Fix: Explicitly provide Store generic to sortData to prevent inference from defaulting to 'never'
    return sortData<Store>(stores, sortField as any, sortDirection);
  }, [data.stores, filter, sortField, sortDirection]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const openAddUser = () => {
    setModalType('user');
    setSelectedEntity({ name: '', email: '', password: '', address: '', role: UserRole.USER });
    setIsModalOpen(true);
  };

  const openAddStore = () => {
    setModalType('store');
    setSelectedEntity({ name: '', email: '', address: '' });
    setIsModalOpen(true);
  };

  const handleSaveEntity = () => {
    // Basic validation check before saving
    if (modalType === 'user') {
      if (!validateName(selectedEntity.name) || !validateEmail(selectedEntity.email) || !validatePassword(selectedEntity.password) || !validateAddress(selectedEntity.address)) {
        alert("Validation failed. Please check your inputs.");
        return;
      }
      const newUser = { ...selectedEntity, id: Math.random().toString(36).substr(2, 9) };
      onUpdate({ users: [...data.users, newUser] });
    } else {
       if (!validateName(selectedEntity.name) || !validateAddress(selectedEntity.address)) {
        alert("Validation failed (Name min 20, Address max 400).");
        return;
      }
      const newStore = { ...selectedEntity, id: Math.random().toString(36).substr(2, 9) };
      onUpdate({ stores: [...data.stores, newStore] });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
            <i className="fa-solid fa-users text-xl"></i>
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Total Users</p>
            <p className="text-2xl font-bold">{stats.totalUsers}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
            <i className="fa-solid fa-store text-xl"></i>
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Total Stores</p>
            <p className="text-2xl font-bold">{stats.totalStores}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
            <i className="fa-solid fa-star text-xl"></i>
          </div>
          <div>
            <p className="text-slate-500 text-sm font-medium">Ratings Submitted</p>
            <p className="text-2xl font-bold">{stats.totalRatings}</p>
          </div>
        </div>
      </div>

      {/* Tabs and Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
            <button 
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'users' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Users
            </button>
            <button 
              onClick={() => setActiveTab('stores')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'stores' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`}
            >
              Stores
            </button>
          </div>

          <div className="flex flex-1 max-w-md relative">
            <i className="fa-solid fa-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i>
            <input 
              type="text" 
              placeholder="Filter by name, email, address..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-100"
              value={filter}
              onChange={e => setFilter(e.target.value)}
            />
          </div>

          <div className="flex gap-2">
            <button 
              onClick={openAddUser}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
            >
              <i className="fa-solid fa-plus"></i> Add User
            </button>
            <button 
              onClick={openAddStore}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
            >
              <i className="fa-solid fa-plus"></i> Add Store
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'users' ? (
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 cursor-pointer hover:text-indigo-600" onClick={() => handleSort('name')}>Name</th>
                  <th className="px-6 py-4 cursor-pointer hover:text-indigo-600" onClick={() => handleSort('email')}>Email</th>
                  <th className="px-6 py-4 cursor-pointer hover:text-indigo-600" onClick={() => handleSort('role')}>Role</th>
                  <th className="px-6 py-4">Address</th>
                  <th className="px-6 py-4 text-right">Rating Info</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map(user => {
                  const userRatings = data.ratings.filter(r => r.userId === user.id);
                  const isOwner = user.role === UserRole.STORE_OWNER;
                  const ownerStore = isOwner ? data.stores.find(s => s.id === user.storeId) : null;
                  const storeAvg = ownerStore ? calculateAverageRating(data.ratings.filter(r => r.storeId === ownerStore.id).map(r => r.value)) : null;

                  return (
                    <tr key={user.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">{user.name}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{user.email}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          user.role === UserRole.ADMIN ? 'bg-indigo-100 text-indigo-700' :
                          user.role === UserRole.STORE_OWNER ? 'bg-amber-100 text-amber-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 truncate max-w-[200px]">{user.address}</td>
                      <td className="px-6 py-4 text-right text-sm">
                        {isOwner ? (
                          <div className="flex items-center justify-end gap-1 text-amber-500">
                            <i className="fa-solid fa-star"></i>
                            <span className="font-bold">{storeAvg?.toFixed(1) || 'N/A'}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400">Normal User</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 cursor-pointer hover:text-indigo-600" onClick={() => handleSort('name')}>Store Name</th>
                  <th className="px-6 py-4 cursor-pointer hover:text-indigo-600" onClick={() => handleSort('email')}>Email</th>
                  <th className="px-6 py-4">Address</th>
                  <th className="px-6 py-4 text-right">Avg Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStores.map(store => {
                  const storeRatings = data.ratings.filter(r => r.storeId === store.id);
                  const avg = calculateAverageRating(storeRatings.map(r => r.value));
                  return (
                    <tr key={store.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">{store.name}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{store.email}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{store.address}</td>
                      <td className="px-6 py-4 text-right text-sm">
                        <div className="flex items-center justify-end gap-1 text-amber-500">
                          <i className="fa-solid fa-star"></i>
                          <span className="font-bold">{avg.toFixed(1)}</span>
                          <span className="text-slate-400 font-normal">({storeRatings.length})</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-lg">Add {modalType === 'user' ? 'New User' : 'New Store'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input 
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-100"
                  value={selectedEntity.name}
                  onChange={e => setSelectedEntity({...selectedEntity, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input 
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-100"
                  value={selectedEntity.email}
                  onChange={e => setSelectedEntity({...selectedEntity, email: e.target.value})}
                />
              </div>
              {modalType === 'user' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                    <input 
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-100"
                      value={selectedEntity.password}
                      type="password"
                      onChange={e => setSelectedEntity({...selectedEntity, password: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                    <select 
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-100"
                      value={selectedEntity.role}
                      onChange={e => setSelectedEntity({...selectedEntity, role: e.target.value})}
                    >
                      {Object.values(UserRole).map(role => <option key={role} value={role}>{role}</option>)}
                    </select>
                  </div>
                </>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                <textarea 
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-100 h-24"
                  value={selectedEntity.address}
                  onChange={e => setSelectedEntity({...selectedEntity, address: e.target.value})}
                />
              </div>
            </div>
            <div className="p-6 bg-slate-50 flex justify-end gap-3">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 hover:text-slate-800 font-medium">Cancel</button>
              <button onClick={handleSaveEntity} className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-md">Create {modalType === 'user' ? 'User' : 'Store'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
