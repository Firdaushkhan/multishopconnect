import React, { useState, useEffect } from 'react';
import { Settings, Users, User, ShoppingBag, MessageSquare, Activity, UserPlus, ChevronRight, LogOut, ArrowLeft } from 'lucide-react';
import CreateAdminForm from './CreateAdminForm';
import UserDashboard from './UserDashboard';
import AdminDashboard from './AdminDashboard';
import { isMaster } from "../utils/rolePermissions";
import { registerUser, loginUser } from "../services/userService";
import { fetchAdmins, fetchAllUsers, fetchShopkeepers, fetchAllDemands } from "../services/adminService";
import { fetchMasterStats } from "../services/userService";

export default function MasterDashboard({ currentUser, logout, setCurrentView, viewedUser }) {
  const [impersonateUser, setImpersonateUser] = useState(null);
  const [db, setDb] = useState({ users: [], shopkeepers: [], demands: [], offers: [] });
  const [showShops, setShowShops] = useState(false);
  const [showAdmins, setShowAdmins] = useState(false);
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [viewMode, setViewMode] = useState('main'); 
// main | userList | impersonateUser

const [showUsers, setShowUsers] = useState(false);
const [shopCount, setShopCount] = useState(0);
const [shopkeepers, setShopkeepers] = useState([]);
const [showResetModal, setShowResetModal] = useState(false);
const [resetEmail, setResetEmail] = useState("");
const [resetPassword, setResetPassword] = useState("");



const [selectedUser, setSelectedUser] = useState(null);
const [selectedAdmin, setSelectedAdmin] = useState(null);
const [userSearch, setUserSearch] = useState("");
const [adminSearch, setAdminSearch] = useState("");
const [shopSearch, setShopSearch] = useState("");
const [stats, setStats] = useState({
  shops: 0,
  users: 0,
  admins: 0,
  interns: 0
});




const isImpersonationMode = typeof goBack === "function";
const isViewOnlyMode = isMaster(currentUser);

if (!currentUser) {
  return null; // ya loading spinner
}


  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 2000);
    return () => clearInterval(interval);
  }, []);



const loadData = async () => {
  console.log("MASTER ROLE:", currentUser.role);

  try {
    // 🔥 ONLY MONGODB
    const [admins, mongoUsers,  mongoShopkeepers, mongoDemands, stats] = await Promise.all([
      fetchAdmins(currentUser),
      fetchAllUsers(currentUser),
      fetchShopkeepers(),
       fetchAllDemands(),
      fetchMasterStats()
    ]);

    // 🔥 ROLE SEPARATION (MongoDB)
    const mongoAdmins = admins;

    const mongoNormalUsers = mongoUsers.filter(
      u => u.role === "user" || u.role === "intern"
    );

    

    // ✅ DB STATE = PURE MONGODB
    setDb({
      users: [
        ...mongoAdmins,
        ...mongoNormalUsers
      ],
      demands: mongoDemands || [],   // agar stats me ho
      offers: stats.offers || []      // agar stats me ho
    });

    // ✅ SHOPKEEPERS = PURE MONGODB
    setShopkeepers(mongoShopkeepers);

    // ✅ COUNTS
    setShopCount(stats.shops);

  } catch (err) {
    console.error("Failed to load master data", err);
  }
};



const adminCount = db?.users
  ? db.users.filter(u => u.role === "admin").length
  : 0;

const activeUsersCount = db?.users
  ? db.users.filter(
      u =>
        (u.role === "user" || u.role === "intern") &&
        u.status === "active"
    ).length
  : 0;


const totalDemands = db.demands ? db.demands.length : 0;







// 🔥 1st priority — USER DASHBOARD
if (impersonateUser) {
  console.log("RENDER USER DASHBOARD", impersonateUser);

  return (
    <UserDashboard
      currentUser={impersonateUser}
      isAdminView={true}
      goBack={() => setImpersonateUser(null)}
    />
  );
}

if (selectedAdmin) {
  return (
    <AdminDashboard
      currentUser={selectedAdmin}
      
      goBack={() => setSelectedAdmin(null)}


    />
  );
}


// 🔥 USER DASHBOARD OPEN FROM ADMIN / MASTER
if (impersonateUser) {
  return (
    <UserDashboard
      currentUser={impersonateUser}
      isAdminView={true}
      goBack={() => setImpersonateUser(null)}
    />
  );
}




// 🔥 RESTORE: MASTER → USER DASHBOARD (ORIGINAL FLOW)
if (selectedUser) {
  return (
    <UserDashboard
      currentUser={selectedUser}   // 🔒 master hi rahe

       // 🔐 IMPERSONATION SIGNAL — MUST
      goBack={() => setSelectedUser(null)}
    />
  );
}


const handleResetMaster = async () => {
  console.log("SENDING:", resetEmail, resetPassword);

  const res = await fetch(`${process.env.REACT_APP_API_URL}/api/master/reset-master`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: resetEmail,
      password: resetPassword
    })
  });

  const data = await res.json();
  console.log("RESPONSE:", data);

  setShowResetModal(false);
  alert("Master credentials updated. Please logout and login again.");
};




  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-50 to-slate-100'>
      <nav className='bg-white shadow-sm border-b'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
          <div className='flex justify-between items-center'>
            <div
  className='flex items-center gap-3 cursor-pointer'
  onClick={() => setShowResetModal(true)}
>

              <div className='w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center'>
                <Settings className='w-6 h-6 text-white' />
              </div>
              <div>
                <h1 className='text-lg font-bold text-gray-900'>Master Dashboard</h1>
                <p className='text-xs text-gray-500'>System Administrator</p>
              </div>
            </div>
            
            <div className='flex items-center gap-3'>
              <span className='text-sm text-gray-600 hidden md:block'>
                Logged in as: <span className='font-semibold'>{currentUser.name}</span>
              </span>
              <button 
                onClick={logout} 
                className='px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center gap-2 transition-colors'
              >
                <LogOut className='w-4 h-4' /> Logout
              </button>
            </div>
          </div>
        </div>
      </nav>




      {showResetModal && (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg p-6 w-[400px]">
      <h2 className="text-lg font-semibold mb-4">
        Reset Master Credentials
      </h2>

      <input
        type="email"
        placeholder="New Email"
        className="w-full border px-3 py-2 rounded mb-3"
        value={resetEmail}
        onChange={(e) => setResetEmail(e.target.value)}
      />

      <input
        type="text"
        placeholder="New Password"
        className="w-full border px-3 py-2 rounded mb-4"
        value={resetPassword}
        onChange={(e) => setResetPassword(e.target.value)}
      />

      <div className="flex justify-end gap-3">
        <button
          onClick={() => setShowResetModal(false)}
          className="px-4 py-2 border rounded"
        >
          Cancel
        </button>

        <button
          onClick={handleResetMaster}
          className="px-4 py-2 bg-indigo-600 text-white rounded"
        >
          Save
        </button>
      </div>
    </div>
  </div>
)}


      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
          <div className='bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow'>
            <div className='flex items-center justify-between mb-4'>
              <div className='w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center'>
                <UserPlus className='w-6 h-6 text-indigo-600' />
              </div>
              <div className='text-right'>
                <p className='text-sm text-gray-500'>Admins</p>
                <p className='text-3xl font-bold text-gray-900'>{adminCount}</p>
              </div>
            </div>
            <p className='text-sm text-gray-600'>Total administrators in system</p>
          </div>

          <div className='bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow'>
            <div className='flex items-center justify-between mb-4'>
              <div className='w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center'>
                <Users className='w-6 h-6 text-blue-600' />
              </div>
              <div className='text-right'>
                <p className='text-sm text-gray-500'>Active Users</p>
                <p className='text-3xl font-bold text-gray-900'>{activeUsersCount}</p>
              </div>
            </div>
            <p className='text-sm text-gray-600'>Users & interns currently active</p>
          </div>

          <div className='bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow'>
            <div className='flex items-center justify-between mb-4'>
              <div className='w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center'>
                <ShoppingBag className='w-6 h-6 text-green-600' />
              </div>
              <div className='text-right'>
                <p className='text-sm text-gray-500'>Shops</p>
                <p className='text-3xl font-bold text-gray-900'>{shopCount}</p>
              </div>
            </div>
            <p className='text-sm text-gray-600'>Total registered shops</p>
          </div>

          <div className='bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow'>
            <div className='flex items-center justify-between mb-4'>
              <div className='w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center'>
                <MessageSquare className='w-6 h-6 text-orange-600' />
              </div>
              <div className='text-right'>
                <p className='text-sm text-gray-500'>Total Demands</p>
                <p className='text-3xl font-bold text-gray-900'>{totalDemands}</p>
              </div>
            </div>
            <p className='text-sm text-gray-600'>Demand requests from users</p>
          </div>
        </div>


        {/* CREATE ADMIN HEADER (DEMAND STYLE) */}
<div className="bg-white rounded-xl border p-6 mb-8">
  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
    <div>
      <h2 className="text-xl font-bold text-gray-900">
        Create Admin
      </h2>
      <p className="text-gray-600">
        Create a new admin account
      </p>
    </div>

    <button
      onClick={() => setShowCreateAdmin(true)}
      className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2"
    >
      + Create Admin
    </button>
  </div>
</div>


    
    

        <div className='grid md:grid-cols-3 gap-6'>
          <div
  onClick={() => {
    setShowUsers(!showUsers);
    setShowAdmins(false);
    setShowShops(false);
  }}
  className='bg-white p-6 rounded-xl border hover:shadow cursor-pointer'
>

   <input
  type="text"
  placeholder="Search users..."
  className="w-full mt-3 px-3 py-2 mb-4 border rounded-lg text-sm"
  value={userSearch}
  onChange={(e) => setUserSearch(e.target.value)}
/>
  <div className='w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4'>
    <Users className='w-6 h-6 text-blue-600' />
  </div>

  <h3 className='text-lg font-semibold mb-2'>User Dashboard</h3>
  <p className='text-sm'>Access user view</p>
  <ChevronRight className='w-5 h-5 text-slate-400' />



  


  {/* ✅ USER LIST — CARD KE NICHE */}
  {showUsers && (
    <div className='mt-4 bg-slate-50 p-4 rounded-lg'>
      <h4 className='font-semibold mb-3'>Registered Users</h4>

      {db?.users?.filter(u => u.role === 'user').length === 0 && (
        <p>No users registered.</p>
      )}

      <div className='space-y-2'>
        {db?.users
          ?.filter(
            u => 
              u.role === 'user'&&

          (
        u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.email?.toLowerCase().includes(userSearch.toLowerCase())
      )
          )
          ?.map(user => (
            console.log("USER CLICK LIST ITEM:", user),
            <button
              key={user._id || user.id}
              onClick={() => setSelectedUser(user)}
              className="w-full text-left p-3 bg-white rounded-lg hover:bg-slate-200"
            >
              <p className="font-semibold">{user.name}</p>
              <p className="text-xs text-gray-600">{user.email}</p>
            </button>
          ))}
      </div>
    </div>
  )}
</div>


       


          <div
  onClick={() => {
    setShowAdmins(!showAdmins);
    setShowUsers(false);
    setShowShops(false);
  }}
  className='bg-white p-6 rounded-xl border hover:shadow cursor-pointer'
>

  <input
  type="text"
  placeholder="Search admins..."
  className="w-full mt-3 px-3 py-2 mb-4 border rounded-lg text-sm"
  value={adminSearch}
  onChange={(e) => setAdminSearch(e.target.value)}
/>
  <div className='w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4'>
    <UserPlus className='w-6 h-6 text-indigo-600' />
  </div>

  <h3 className='text-lg font-semibold mb-2'>Admin Dashboard</h3>
  <p className='text-sm'>Manage users & shops</p>
  <ChevronRight className='w-5 h-5 text-slate-400' />
  

  {/* ✅ ADMIN LIST — CARD KE NICHE */}
  {showAdmins && (
    <div className='mt-4 bg-slate-50 p-4 rounded-lg'>
      <h4 className='font-semibold mb-3'>Registered Admins</h4>

      {db?.users?.filter(u => u.role === 'admin').length === 0 && (
        <p>No admins registered.</p>
      )}

      <div className='space-y-2'>
        {db?.users
  ?.filter(
    u =>
      u.role === 'admin' &&
      (
        u.name?.toLowerCase().includes(adminSearch.toLowerCase()) ||
        u.email?.toLowerCase().includes(adminSearch.toLowerCase())
      )
  )
          ?.map(admin => (
            <button
              key={admin._id || admin.id}
              onClick={() => setSelectedAdmin(admin)}
              className="w-full text-left p-3 bg-white rounded-lg hover:bg-slate-200"
            >
              <p className="font-semibold">{admin.name}</p>
              <p className="text-xs text-gray-600">{admin.email}</p>
            </button>
          ))}
      </div>
    </div>
  )}
</div>



          <div 
            onClick={() => setShowShops(!showShops)}
            className='bg-white p-6 rounded-xl border hover:shadow cursor-pointer'
          >
            <input
             type="text"
             placeholder="Search shops..."
             className="w-full mt-3 px-3 py-2 mb-4 border rounded-lg text-sm"
               value={shopSearch}
               onChange={(e) => setShopSearch(e.target.value)}
            />
            <div className='w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4'>
              <ShoppingBag className='w-6 h-6 text-green-600' />
            </div>
            <h3 className='text-lg font-semibold mb-2'>View Shops</h3>
            <p className='text-sm'>See all registered shops</p>
            <ChevronRight className='w-5 h-5 text-slate-400' />
          </div>
        </div>

        {showShops && (
          <div className='mt-8 bg-white p-6 rounded-xl border'>
            <h3 className='text-lg font-semibold mb-4'>Registered Shopkeepers</h3>
            
            {shopkeepers.length === 0 && <p>No shops registered.</p>}

<div className='space-y-4'>
  {shopkeepers
    .filter(
      shop =>
        shop.name?.toLowerCase().includes(shopSearch.toLowerCase()) ||
        shop.email?.toLowerCase().includes(shopSearch.toLowerCase()) ||
        shop.category?.toLowerCase().includes(shopSearch.toLowerCase())
    )
    .map(shop => (
      <div
        key={shop._id}
        className='p-4 bg-slate-100 rounded-xl'
      >
        <p className='font-semibold'>{shop.name}</p>
        <p className='text-sm'>{shop.email} | {shop.phone}</p>
        <p className='text-xs'>Category: {shop.category}</p>
        <p className='text-xs'>
          Status: {shop.status}
        </p>
        <p className='text-xs'>
          Registered: {new Date(shop.createdAt).toLocaleString()}
        </p>
      </div>
    ))}
</div>

          </div>
        )}
      </div>
      {showCreateAdmin && (
  <CreateAdminForm
  currentUser={currentUser}   // ✅ ADD THIS LINE
    onClose={() => setShowCreateAdmin(false)}
    onSuccess={() => setShowCreateAdmin(false)}
  />
)}

    </div>
  );
}
