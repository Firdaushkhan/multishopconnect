import React, { useState, useEffect } from 'react';
import { Settings, Users, User, ShoppingBag, MessageSquare, Activity, UserPlus, ChevronRight, LogOut, ArrowLeft } from 'lucide-react';
import UserDashboard from './UserDashboard';
import AdminDashboard from './AdminDashboard';
import { isIntern } from "../utils/rolePermissions";
import { getUsers, fetchMasterStats } from "../services/userService";
import {
  fetchShopkeepers,
  fetchAllDemands
} from "../services/adminService";


export default function MasterDashboard({ currentUser, logout, setCurrentView }) {
  const [impersonateUser, setImpersonateUser] = useState(null);
  const [db, setDb] = useState({ users: [], shopkeepers: [], demands: [], offers: [] });
  const [showShops, setShowShops] = useState(false);
  const [showAdmins, setShowAdmins] = useState(false);
  const [viewMode, setViewMode] = useState('main'); 
// main | userList | impersonateUser

const [showUsers, setShowUsers] = useState(false);

const [selectedUser, setSelectedUser] = useState(null);
const [selectedAdmin, setSelectedAdmin] = useState(null);
const [userSearch, setUserSearch] = useState("");
const [adminSearch, setAdminSearch] = useState("");
const [shopSearch, setShopSearch] = useState("");




const isImpersonationMode = typeof goBack === "function";
const isViewOnlyMode = isIntern(currentUser);


  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 2000);
    return () => clearInterval(interval);
  }, []);





 const loadData = async () => {
  try {
    // 🔥 MongoDB se users
    const users = await getUsers();

    // 🔥 MongoDB se shops + demands
    const [shopkeepers, demands] = await Promise.all([
      fetchShopkeepers(),
      fetchAllDemands()
    ]);

    // 🔥 Same statistics logic as Master Dashboard
    setDb({
      users: users || [],
      shopkeepers: shopkeepers || [],
      demands: demands || [],
      offers: []
    });

  } catch (err) {
    console.error("Failed to load intern dashboard data", err);
  }
};

  // Calculate counts
  const adminCount = db.users.filter(u => u.role === 'admin').length;
  const activeUsersCount = db.users.filter(u => 
    (u.role === 'user' || u.role === 'intern') && u.status === 'active'
  ).length;
  const shopCount = db.shopkeepers.length;
  const totalDemands = db.demands.length;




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
      currentUser={selectedUser}
       // 🔐 IMPERSONATION SIGNAL — MUST
      goBack={() => setSelectedUser(null)}
    />
  );
}





  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-50 to-slate-100'>
      <nav className='bg-white shadow-sm border-b'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
          <div className='flex justify-between items-center'>
            <div className='flex items-center gap-3'>
              <div className='w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center'>
                <Settings className='w-6 h-6 text-white' />
              </div>
              <div>
                <h1 className='text-lg font-bold text-gray-900'>Intern Dashboard</h1>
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

      {db.users.filter(u => u.role === 'user').length === 0 && (
        <p>No users registered.</p>
      )}

      <div className='space-y-2'>
        {db.users
          .filter(
            u => 
              u.role === 'user'&&

          (
        u.name?.toLowerCase().includes(userSearch.toLowerCase()) ||
        u.email?.toLowerCase().includes(userSearch.toLowerCase())
      )
          )
          .map(user => (
            <button
              key={user.id}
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

      {db.users.filter(u => u.role === 'admin').length === 0 && (
        <p>No admins registered.</p>
      )}

      <div className='space-y-2'>
        {db.users
  .filter(
    u =>
      u.role === 'admin' &&
      (
        u.name?.toLowerCase().includes(adminSearch.toLowerCase()) ||
        u.email?.toLowerCase().includes(adminSearch.toLowerCase())
      )
  )
          .map(admin => (
            <button
              key={admin.id}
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
            
            {db.shopkeepers.length === 0 && <p>No shops registered.</p>}
            
            <div className='space-y-4'>
             {db.shopkeepers
  .filter(
    shop =>
      shop.name?.toLowerCase().includes(shopSearch.toLowerCase()) ||
      shop.email?.toLowerCase().includes(shopSearch.toLowerCase()) ||
      shop.category?.toLowerCase().includes(shopSearch.toLowerCase())
  )
  .map(shop => (

                <div key={shop.id} className='p-4 bg-slate-100 rounded-xl'>
                  <p className='font-semibold'>{shop.name}</p>
                  <p className='text-sm'>{shop.email} | {shop.phone}</p>
                  <p className='text-xs'>Category: {shop.category}</p>
                  <p className='text-xs'>Status: {shop.allowed ? 'Approved' : 'Pending'}</p>
                  <p className='text-xs'>Registered: {shop.timestamp}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
