import React, { useState } from 'react';
import { Building2, ArrowRight } from 'lucide-react';
import { registerUser } from '../services/userService';
import { registerShopkeeper } from '../services/shopkeeperService';
import { toast } from 'react-toastify';


export default function RegisterPage({ setCurrentView }) {
  const [accountType, setAccountType] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [category, setCategory] = useState('');

 const handleRegister = async () => {
  if (!name || !email || !password || !accountType) {
    toast.warning('Please fill all fields');
    return;
  }

  try {
    if (accountType === 'shopkeeper') {
      if (!phone || !category) {
        toast.warning('Please complete shopkeeper fields');
        return;
      }

      await registerShopkeeper({
        name,
        email,
        phone,
        password,
        category
      });

      toast.info(
        'Shopkeeper registered successfully! Awaiting admin approval.'
      );
      setCurrentView('login');
      return;
    }

    // 👇 normal user
    await registerUser({
      name,
      email,
      password,
      role: accountType,
      status: 'active'
    });

    toast.success('User registered successfully!');
    setCurrentView('login');

  } catch (err) {
    // 🔥 YAHI SE TOAST ERROR AAYEGA
    toast.error(err.message || 'Registration failed');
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
            Create Account
          </h2>
          <p className="text-slate-600">Register to continue</p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm relative">

         
  <button
    onClick={() => setCurrentView("login")}
    className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-indigo-600 text-2xl font-bold"
    title="Go to Sign In"
  >
    →
  </button>
          <div className="space-y-5">
             <div>
              <label className="block text-sm font-medium mb-2">
                Account Type
              </label>
              <select
                className="w-full px-4 py-3 border rounded-lg"
                value={accountType}
                onChange={(e) => setAccountType(e.target.value)}
              >
                <option value="">Select</option>
                <option value="shopkeeper">Shopkeeper</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Full Name
              </label>
              <input
                type="text"
                className="w-full px-4 py-3 border rounded-lg"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Email
              </label>
              <input
                type="email"
                className="w-full px-4 py-3 border rounded-lg"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Password
              </label>
              <input
                type="password"
                className="w-full px-4 py-3 border rounded-lg"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {accountType === 'shopkeeper' && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Phone
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border rounded-lg"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Shop Category
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border rounded-lg"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  />
                </div>
              </>
            )}

            <button
              onClick={handleRegister}
              className="w-full py-3 bg-indigo-600 text-white rounded-lg"
            >
              Create Account
            </button>

          </div>
        </div>
      </div>
    </div>
  );
}
