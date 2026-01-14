import React, { useState, useEffect } from 'react';
import { Users, User, UserPlus, LogOut } from 'lucide-react';
import { getDB, saveDB } from "../data/localDB"; // temporary
import { registerUser, getUsers } from "../services/userService";
import BackButton from './BackButton';
import UserDashboard from "./UserDashboard";
import {
  canManageUsers,
  canViewAdminDashboard
} from "../utils/rolePermissions";
import { createUserByAdmin } from "../services/adminService";
import { updateUserStatus } from "../services/adminService";

export default function AdminDashboard({ currentUser, logout, setCurrentView, setImpersonateUser, isAdminView = false,
  goBack}) {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [status, setStatus] = useState('active');
  const [openUserDashboard, setOpenUserDashboard] = useState(null);
  const [openUser , setOpenUser] = useState(null);



  const isImpersonationMode = typeof goBack === "function";

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
  try {
    const allUsers = await getUsers();

    const filtered = allUsers.filter(
      u => u.role !== "admin" && u.role !== "master"
    );

    setUsers(filtered);
  } catch (err) {
    console.error("Failed to load users", err);
  }
};


  const handleCreateUser = async () => {
  if (isImpersonationMode) return;
  if (!canManageUsers(currentUser)) return;

  if (!name || !email || !password) {
    alert("Please fill all fields");
    return;
  }

  try {
    await createUserByAdmin(currentUser, {
      name,
      email,
      password,
      role,     // "user" or "intern"
      status    // "active"
    });

    alert("User created successfully!");

    setName("");
    setEmail("");
    setPassword("");
    setRole("user");
    setStatus("active");

    loadData(); // 🔄 refresh list (Mongo data)
  } catch (err) {
    alert(err.message || "User creation failed");
  }
};


const handleStatusChange = async (userId, newStatus) => {
  try {
    await updateUserStatus(currentUser, userId, newStatus);
    loadData(); // 🔄 refresh users list
  } catch (err) {
    alert(err.message);
  }
};
   
  if (openUser) {
  return (
    <UserDashboard
      currentUser={openUser}
      isAdminView={true}
      goBack={() => setOpenUser(null)}
    />
  );
}


  const handleBack = () => {
  // 🟢 MasterDashboard se aaye ho (selectedAdmin case)
  if (typeof logout === "function") {
    logout();          // setSelectedAdmin(null)
    return;
  }

  // 🟢 Agar future me direct view use ho
  if (typeof goBack === "function") {
    goBack();
    return;
  }

  // 🟢 Fallback (safe)
  if (typeof setCurrentView === "function") {
    setCurrentView("master");
  }
};



// 🔒 ADMIN → USER DASHBOARD (SAFE & LOCAL)
if (openUser) {
  return (
    <UserDashboard
      currentUser={openUser}
      logout={() => setOpenUser(null)}
      setCurrentView={setCurrentView}
    />
  );
}



if (!canViewAdminDashboard(currentUser)) {
  return null;
}

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
          {isAdminView && (
        <button
         onClick={goBack}
         className="absolute top-4 left-4 text-blue-600 text-sm"
        >
    ← Back to Admin
       </button>
        )}

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold">Admin Dashboard</h1>
                <p className="text-xs text-gray-500">{currentUser?.name}</p>
              </div>
            </div>
             

              {/* RIGHT SIDE (🔥 IMPORTANT) */}
          <div className="flex items-center gap-3">
             
           <BackButton onBack={handleBack} />


      

            <button 
              onClick={() => {
    if (typeof goBack === "function") {
      // 🔁 MasterDashboard se aaya hai
      goBack();
    } else if (typeof setCurrentView === "function") {
      // 🔁 Normal admin view
      setCurrentView("login");
    } else {
      // ❌ LAST FALLBACK (real logout)
      logout();
    }
  }}

              className="px-4 py-2 bg-red-600 text-white rounded-lg flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Create User Form */}
        <div className="bg-white rounded-xl border p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <UserPlus className="w-5 h-5" /> Create User
          </h2>
          
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <input 
              className="px-4 py-3 border rounded-lg" 
              placeholder="Name" 
              value={name} 
              onChange={e => setName(e.target.value)} 
            />
            <input 
              className="px-4 py-3 border rounded-lg" 
              placeholder="Email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
            />
            <input 
              className="px-4 py-3 border rounded-lg" 
              placeholder="Password" 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
            />
            <select 
              className="px-4 py-3 border rounded-lg" 
              value={role} 
              onChange={e => setRole(e.target.value)}
            >
              <option value="user">User</option>
              <option value="intern">Intern</option>
            </select>
          </div>
          
          <button 
            onClick={handleCreateUser} 
            className="mt-4 px-6 py-3 bg-indigo-600 text-white rounded-lg"
          >
            Create User
          </button>
        </div>

        {/* Users List */}
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <User className="w-5 h-5" /> All Users
          </h2>
          
          {users.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No users created</p>
          ) : (
            <div className="space-y-4">
              {users.map(u => (
               <div key={u._id} className="p-4 bg-gray-100 rounded-xl flex justify-between items-center">

                  <div>
                    <p className="font-semibold">{u.name}</p>
                    <p className="text-sm">{u.email}</p>
                    <p className="text-xs">Role: {u.role}</p>
                  </div>
                  <div className="flex gap-2">
                    <span className={`px-2 py-1 rounded text-xs ${u.status === 'active' ? 'bg-green-200' : 'bg-red-200'}`}>
                      {u.status}
                    </span>
                    <button 
                      onClick={() => {
                        if (isImpersonationMode) return;

                       handleStatusChange(u._id, 'active');

                      }} 
                      className="px-3 py-2 bg-green-600 text-white rounded-lg text-xs"
                    >
                      Activate
                    </button>
                    <button 
                      onClick={() =>{
                        if (isImpersonationMode) return;
                       handleStatusChange(u._id, 'inactive');

                      }} 
                      className="px-3 py-2 bg-red-600 text-white rounded-lg text-xs"
                    >
                      Deactivate
                    </button>
                     {u.role === 'user' && (
                    <button
  
  onClick={() => setOpenUser(u)}
  className="bg-blue-500 text-white px-3 py-1 rounded text-sm ml-2"
>
  Open
</button>

                     )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
