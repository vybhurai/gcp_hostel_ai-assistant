import React, { useState } from 'react';
import { Login } from './views/Login';
import { StudentDashboard } from './views/StudentDashboard';
import { AdminDashboard } from './views/AdminDashboard';
import { User, UserRole } from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  if (!currentUser) {
    return <Login onLogin={setCurrentUser} />;
  }

  if (currentUser.role === UserRole.ADMIN) {
    return <AdminDashboard user={currentUser} onLogout={() => setCurrentUser(null)} />;
  }

  return <StudentDashboard user={currentUser} onLogout={() => setCurrentUser(null)} />;
}
