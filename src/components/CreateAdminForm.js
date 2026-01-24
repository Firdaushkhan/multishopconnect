import React, { useState } from 'react';
import { X, UserPlus } from 'lucide-react';
import { getDB } from '../data/localDB';
import { createAdmin } from "../services/adminService";

export default function CreateAdminForm({ currentUser, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      console.log("🔥 SUBMIT ADMIN FORM");

      const response = await createAdmin(currentUser, {
  name,
  email,
  password
});

alert("Admin created successfully");

onSuccess(); // modal close
loadAdmins(); // 🔥 refresh admin list
    } catch (err) {
      
    console.log("CREATE ADMIN ERROR:", err.message);

    // ❌ SIRF ERROR ME
    if (err.message === "Email already exists") {
      alert("This email is already exist");
    }
    }
  };




  

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl w-full max-w-md">
        
        {/* HEADER */}
        <div className="border-b p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Create Admin</h2>
          <button onClick={onClose}>
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <input
            type="text"
            placeholder="Name"
            className="w-full px-4 py-3 border rounded-lg"
            value={name}
            onChange={e => setName(e.target.value)}
          />

          <input
            type="email"
            placeholder="Email"
            className="w-full px-4 py-3 border rounded-lg"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full px-4 py-3 border rounded-lg"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-gray-100 rounded-lg"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex-1 py-3 bg-indigo-600 text-white rounded-lg"
            >
              Create Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
