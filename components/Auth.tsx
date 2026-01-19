
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { validateEmail, validatePassword, validateName, validateAddress } from '../utils';

interface AuthProps {
  isRegistering: boolean;
  onToggle: () => void;
  onLogin: (user: User) => void;
  onRegister: (user: User) => void;
  users: User[];
}

export const AuthView: React.FC<AuthProps> = ({ isRegistering, onToggle, onLogin, onRegister, users }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    address: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!validateEmail(formData.email)) newErrors.email = 'Invalid email address';
    if (!validatePassword(formData.password)) newErrors.password = '8-16 chars, 1 uppercase, 1 special char';
    
    if (isRegistering) {
      if (!validateName(formData.name)) newErrors.name = 'Name must be 20-60 characters';
      if (!validateAddress(formData.address)) newErrors.address = 'Address max 400 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isRegistering) {
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        ...formData,
        role: UserRole.USER
      };
      onRegister(newUser);
    } else {
      const user = users.find(u => u.email === formData.email && u.password === formData.password);
      if (user) {
        onLogin(user);
      } else {
        setErrors({ general: 'Invalid email or password' });
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-indigo-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full mb-4">
            <i className="fa-solid fa-store text-2xl"></i>
          </div>
          <h2 className="text-3xl font-bold text-slate-900">{isRegistering ? 'Create Account' : 'Welcome Back'}</h2>
          <p className="text-slate-500 mt-2">{isRegistering ? 'Sign up to start rating stores' : 'Login to your dashboard'}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errors.general && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
              {errors.general}
            </div>
          )}

          {isRegistering && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="Min 20 characters"
                  className={`w-full px-4 py-2 border rounded-lg outline-none transition-all ${errors.name ? 'border-red-500' : 'border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'}`}
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                <textarea
                  className={`w-full px-4 py-2 border rounded-lg outline-none transition-all h-20 ${errors.address ? 'border-red-500' : 'border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'}`}
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                />
                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              className={`w-full px-4 py-2 border rounded-lg outline-none transition-all ${errors.email ? 'border-red-500' : 'border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'}`}
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input
              type="password"
              placeholder="8-16 chars, Uppercase, Special"
              className={`w-full px-4 py-2 border rounded-lg outline-none transition-all ${errors.password ? 'border-red-500' : 'border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200'}`}
              value={formData.password}
              onChange={e => setFormData({ ...formData, password: e.target.value })}
            />
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-indigo-200 mt-4"
          >
            {isRegistering ? 'Sign Up' : 'Log In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={onToggle}
            className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold"
          >
            {isRegistering ? 'Already have an account? Log In' : 'New here? Create an account'}
          </button>
        </div>
      </div>
    </div>
  );
};
