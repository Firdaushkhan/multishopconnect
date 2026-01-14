import React, { useState } from 'react';
import { Building2 } from 'lucide-react';
import { loginUser } from "../services/userService";

export default function LoginPage({ setCurrentView, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');

  const handleSignIn = async () => {
  if (!email || !password || !role) {
    alert('Please fill all fields');
    return;
  }

  try {
    const user = await loginUser(email, password, role);

    onLoginSuccess({
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      role: user.role
    });

    alert('Login successful!');
    setCurrentView(role === 'shopkeeper' ? 'shop' : user.role);

  } catch (err) {
    // ✅ YAHI TOAST / ALERT AAYEGA
    alert(err.message || "Login failed");
  }
};


  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">
            Welcome Back
          </h2>
        </div>

        <div className="bg-white rounded-xl p-8 shadow border">
          <div className="space-y-5">

            <div>
              <label className="block text-sm mb-2">Email</label>
              <input
                type="email"
                className="w-full px-4 py-3 border rounded-lg"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm mb-2">Password</label>
              <input
                type="password"
                className="w-full px-4 py-3 border rounded-lg"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm mb-2">Role</label>
              <select
                className="w-full px-4 py-3 border rounded-lg"
                value={role}
                onChange={e => setRole(e.target.value)}
              >
                <option value="">Select Role</option>
                <option value="master">Master</option>
                <option value="admin">Admin</option>
                <option value="user">User</option>
                <option value="intern">Intern</option>
                <option value="shopkeeper">Shopkeeper</option>
              </select>
            </div>

            <button
              onClick={handleSignIn}
              className="w-full py-3 bg-indigo-600 text-white rounded-lg"
            >
              Sign In
            </button>

          </div>

          <div className="mt-6 text-center">
            <button
              onClick={() => setCurrentView('landing')}
              className="text-sm text-slate-600"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
