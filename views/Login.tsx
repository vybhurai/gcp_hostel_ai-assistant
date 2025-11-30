import React, { useState } from 'react';
import { UserRole } from '../types';
import { MockBackend } from '../services/mockBackend';
import { User } from '../types';
import { Building2, ArrowRight, Loader2, Lock } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [role, setRole] = useState<UserRole>(UserRole.STUDENT);
  const [name, setName] = useState('');
  const [room, setRoom] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    if (role === UserRole.STUDENT && !room) return;
    if (role === UserRole.ADMIN && !password) return;
    
    setIsLoading(true);
    try {
      const user = await MockBackend.login(name, role === UserRole.ADMIN ? 'Office' : room, role, password);
      onLogin(user);
    } catch (err) {
      alert("Login failed. For Admin, ensure password is 'admin123'.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gcp-blue rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">GCP Hostel Assistant</h1>
          <p className="text-gray-500 text-sm mt-1">Smart living powered by Google Cloud</p>
        </div>

        <div className="flex bg-gray-100 p-1 rounded-lg mb-6">
          <button
            onClick={() => setRole(UserRole.STUDENT)}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${role === UserRole.STUDENT ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
          >
            Student
          </button>
          <button
            onClick={() => setRole(UserRole.ADMIN)}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${role === UserRole.ADMIN ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'}`}
          >
            Admin
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gcp-blue focus:border-transparent outline-none"
              placeholder="e.g. Rahul Sharma"
            />
          </div>

          {role === UserRole.STUDENT && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Room Number</label>
              <input
                type="text"
                required
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gcp-blue focus:border-transparent outline-none"
                placeholder="e.g. 101"
              />
            </div>
          )}

          {role === UserRole.ADMIN && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gcp-blue focus:border-transparent outline-none"
                  placeholder="Enter admin password"
                />
                <Lock className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
              </div>
              <p className="text-xs text-gray-400 mt-1">Hint: admin123</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gcp-blue text-white py-2.5 rounded-lg font-medium hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Enter Hostel <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>
        
        <p className="text-xs text-center text-gray-400 mt-6">
          Powered by Gemini • Vertex AI • Cloud Firestore
        </p>
      </div>
    </div>
  );
};