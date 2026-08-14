import React, { useEffect, useState } from 'react';
import { PlusCircle, Search, Filter, Eye, Clock, DollarSign, Calendar, Package, User, MessageSquare, Bell, Users, Building, CheckCircle, XCircle, UserPlus } from 'lucide-react';
import { getUserDemands, getDB, getPendingShopkeepers, approveShopkeeper, rejectShopkeeper } from '../data/localDB';
import DemandForm from './DemandForm';
import DemandDetailsModal from './DemandDetailsModal';
import BackButton from './BackButton';
import { canCreateDemand, canAcceptOffer,} from "../utils/rolePermissions";
import DemandListModal from "./DemandListModal";
import socket from "../socket"
import { addNotification, getMyNotifications } from "../data/localDB";
import { saveDB } from "../data/localDB";
import { fetchAllDemands, fetchUserDemands } from "../services/demandService";
import { fetchUserOffers } from "../services/offerService";
import { acceptOffer, rejectOffer } from "../services/offerService";
import { formatIndianDateTime } from "../utils/dateTime";


console.log("DemandForm:", DemandForm);
// 🔼🔼🔼 YAHAN TAK 🔼🔼🔼

 export default function UserDashboard({
  currentUser,
  logout,
  setCurrentView,
  isAdminView = false,
  goBack
}) {


  


  const [showDemandListModal, setShowDemandListModal] = useState(false);
  const [selectedDateDemands, setSelectedDateDemands] = useState([]);
  const [notifications, setNotifications] = useState([]);
  



  const handleBack = () => {
  // 🟢 Admin / Master impersonation
  if (typeof goBack === "function") {
    goBack();
    return;
  }

  // 🟢 Normal user login flow (DON'T TOUCH)
  if (typeof setCurrentView === "function") {
    setCurrentView("login");
  }
};


  const [userOffers, setUserOffers] = useState([]);

  const [demands, setDemands] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedDemand, setSelectedDemand] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedDate, setSelectedDate] = useState(''); // YYYY-MM-DD
  const [limit, setLimit] = useState(10); // 10 / 20 / 30
  // ⏱️ Time sort order
const [timeOrder, setTimeOrder] = useState('desc'); 
// 'asc' = old → new
// 'desc' = new → old

  const [sortLatest, setSortLatest] = useState(true);
  
  // New state for shopkeeper approval
  const [pendingShops, setPendingShops] = useState([]);
  const [approvedShops, setApprovedShops] = useState([]);
  const [showShopApproval, setShowShopApproval] = useState(true);
  const [isUpdatingOffer, setIsUpdatingOffer] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  

useEffect(() => {
  if (!currentUser) return;

  const saved =
    JSON.parse(localStorage.getItem("notifications")) || [];

  const filtered = saved.filter(
    n => n.toRole === "user"
  );

  setNotifications(filtered);
}, [currentUser]);


  useEffect(() => {
  if (!currentUser) return;

  console.log("🔌 Connecting socket for user");
  
  loadDemands();

  if (!socket.connected) {
    socket.connect();
  }

 

// ✅ REGISTER ONCE PER USER
if (!socket._registeredUser ) {
  socket.emit("register", {
    id:currentUser.id,
    role: "user",
  });

  socket._registeredUser = true; // 👈 prevents duplicate register
}


  socket.on("notify_user", (data) => {
    console.log("📩 USER NOTIFICATION RECEIVED", data);

    const newNotification = {
      id: Date.now(),
      type: data.type || "NEW_OFFER",
      message: data.message,
      toRole: "user",
      toId: currentUser.id,
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    setNotifications(prev => {
      const updated = [newNotification, ...prev];
      localStorage.setItem("notifications", JSON.stringify(updated));
      return updated;
    });

    // ✅ KEEP AS-IS (no change)
    loadDemands();
  });

  return () => {
    socket.off("notify_user");
  };
}, [currentUser]);




  


  useEffect(() => {
  loadDemands();
  loadShopkeepers(); // ✅ sab users ke liye
  

}, []);




 const loadDemands = async () => {
  try {

    // 🔥 Normal login me id, Admin → User Dashboard me _id
    const loggedUserId = currentUser?.id || currentUser?._id;

    console.log("🔎 USER DASHBOARD ID:", loggedUserId);
    console.log("🔎 CURRENT USER:", currentUser);

    if (!loggedUserId) {
      console.error("❌ User ID not found");
      return;
    }

    // 1️⃣ Mongo se saari demands
    const allDemands = await fetchAllDemands();

    // 2️⃣ Sirf current user ki demands
    const userDemands = allDemands.filter(
      d => String(d.userId) === String(loggedUserId)
    );

    console.log("📦 ALL DEMANDS:", allDemands);
    console.log("👤 USER DEMANDS:", userDemands);

    // 3️⃣ Mongo se user ki offers
    const userOffers = await fetchUserOffers(loggedUserId);

    console.log("📨 USER OFFERS:", userOffers);

    // 4️⃣ Demands + Offers merge
    const mergedDemands = userDemands.map(demand => ({
      ...demand,
      offers: userOffers.filter(
        offer => String(offer.demandId) === String(demand.id)
      )
    }));

    console.log("✅ MERGED DEMANDS:", mergedDemands);

    setDemands(mergedDemands);

  } catch (err) {
    console.error("❌ Failed to load user demands", err);
  }
};









  const loadShopkeepers = async () => {
  try {
    const res = await fetch(`${process.env.REACT_APP_API_URL}/api/users/shopkeepers`);
    const data = await res.json();

    setPendingShops(data.filter(s => !s.allowed));
    setApprovedShops(data.filter(s => s.allowed));
  } catch (err) {
    console.error("Failed to load shopkeepers");
  }
};



const fetchShopkeepersFromMongo = async () => {
  try {
    const res = await fetch(`${process.env.REACT_APP_API_URL}/api/users/shopkeepers`);
    const data = await res.json();

    const pending = data.filter(s => s.allowed === false);
    const approved = data.filter(s => s.allowed === true);

    setPendingShops(pending);
    setApprovedShops(approved);

  } catch (err) {
    console.error("Failed to fetch shopkeepers", err);
  }
};







  const handleApprove = (shopId) => {
  if (currentUser.role !== 'user') {
    alert('Only user can approve shopkeepers');
    return;
  }

  
    approveShopkeeper(shopId);
   
    loadShopkeepers();
  
};

const handleReject = (shopId) => {
  if (currentUser.role !== 'user') {
    alert('Only user can reject shopkeepers');
    return;
  }

  
    rejectShopkeeper(shopId);
    alert('Shopkeeper rejected!');
    loadShopkeepers();
  
};






const approveShopkeeper = async (shopId) => {
  try {
    const res = await fetch(
      `${process.env.REACT_APP_API_URL}/api/users/approve-shopkeeper/${shopId}`,
      { method: "PATCH" }
    );

    const data = await res.json();
    alert(data.message);   // backend ka message

    loadShopkeepers();
  } catch {
    alert("Approval failed");
  }
};








const loadAll = async () => {
  try {

    
    const userDemands = await fetchUserDemands(currentUser.id);

    // 🔥 user ke offers automatically yahin honge
    setDemands(userDemands);
  } catch (err) {
    console.error(err);
  }
};


const getTimeValue = (demand) => {
  if (!demand.createdAt) return 0;

  // agar number hai (timestamp)
  if (typeof demand.createdAt === 'number') {
    return demand.createdAt;
  }

  // agar string hai (date-time string)
  return new Date(demand.createdAt).getTime();
};



 const filteredDemands = demands
  // 🔍 Search + Status + Date
  .filter(demand => {
    const matchesSearch =
      demand.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      demand.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
     filterStatus === 'all' ||
   (filterStatus === 'active' && Date.now() < demand.deadlineTimestamp) ||
   (filterStatus === 'expired' && Date.now() > demand.deadlineTimestamp);



    // 📅 Date filter
    if (selectedDate) {
      const demandDate = new Date(getTimeValue(demand))
        .toISOString()
        .split('T')[0];

      if (demandDate !== selectedDate) return false;
    }

    return matchesSearch && matchesStatus;
  })

  // ⏱️ TIME SORT (ASC / DESC) — NOW 100% WORKING
  .sort((a, b) => {
    const timeA = getTimeValue(a);
    const timeB = getTimeValue(b);

    if (timeOrder === 'asc') {
      return timeA - timeB; // old → new
    }

    return timeB - timeA; // new → old
  })

  // 🔢 RANGE
  .slice(0, limit);



  const getStatusColor = (demand) => {
    if (Date.now() > demand.deadlineTimestamp) return 'bg-red-100 text-red-800';
    return 'bg-green-100 text-green-800';
  };

  const getStatusText = (demand) => {
    if (Date.now() > demand.deadlineTimestamp) return 'Expired';
    return 'Active';
  };

  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'master';



  const handleLogout = () => {
  // 🟢 Impersonation case
  if (typeof goBack === "function") {
    goBack();
    return;
  }

  // 🟢 Normal user logout (DON'T CHANGE)
  logout();
};








const handleAcceptOffer = async (offer) => {
  try {
    // 1️⃣ DB UPDATE (REAL)
    await acceptOffer(offer._id);

    // 2️⃣ SOCKET NOTIFICATION (REALTIME)
    socket.emit("offer_status_changed", {
      shopkeeperId: offer.shopId,
      offerId: offer._id,
      status: "accepted",
      message: "Your offer has been accepted",
    });

    // 3️⃣ REFRESH
    loadDemands();
  } catch (err) {
    console.error("Accept failed", err);
  }
};

const handleRejectOffer = async (offer) => {
  try {
    await rejectOffer(offer._id);

    socket.emit("offer_status_changed", {
      shopkeeperId: offer.shopId,
      offerId: offer._id,
      status: "rejected",
      message: "Your offer has been rejected",
    });

    loadDemands();
  } catch (err) {
    console.error("Reject failed", err);
  }
};


// date key helper
const getDateKey = (d) =>
  new Date(
    typeof d.createdAt === "number" ? d.createdAt : new Date(d.createdAt)
  )
    .toISOString()
    .split("T")[0];

// group demands by date (for list only)
const demandsByDate = (Array.isArray(filteredDemands) ? filteredDemands : [])
  .reduce((acc, d) => {
    const key = getDateKey(d);
    if (!acc[key]) acc[key] = [];
    acc[key].push(d);
    return acc;
  }, {});


// 🔹 DATE-WISE UNIQUE DEMANDS (Dashboard cards ke liye)
const uniqueDateDemands = Object.values(
  filteredDemands.reduce((acc, demand) => {
    const dateKey = new Date(demand.createdAt)
      .toISOString()
      .split("T")[0];

    // sirf pehli demand rakho us date ki
    if (!acc[dateKey]) {
      acc[dateKey] = demand;
    }

    return acc;
  }, {})
);




// 🔐 GLOBAL IMPERSONATION FLAG
const isImpersonationMode = typeof goBack === "function";



  const isSameDate = (timestamp, selectedDate) => {
  if (!selectedDate) return true;

  const demandDate = new Date(timestamp)
    .toISOString()
    .split('T')[0];

  return demandDate === selectedDate;
};




const handleExportExcel = () => {
window.open(`${process.env.REACT_APP_API_URL}/api/demands/excel-sheet`, "_blank");
};

  return (
    
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold">
                  {isAdmin ? 'Admin Dashboard' : 'Demand Portal'}
                </h1>
                <p className="text-xs text-gray-500">Welcome, {currentUser.name}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">



              <div className="relative">
  {/* 🔔 Bell Icon */}
  <button
    onClick={() => setShowNotifications(prev => !prev)}
    className="relative p-2 rounded-full hover:bg-gray-100"
  >
    <Bell className="w-6 h-6 text-gray-700" />

    {/* 🔴 Unread badge */}
    {unreadCount > 0 && (
      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
        {unreadCount}
      </span>
    )}
  </button>

  {/* 🔽 Dropdown */}
  {showNotifications && (
    <div className="absolute right-0 mt-2 w-80 bg-white border rounded-xl shadow-lg z-50">
      <div className="p-3 border-b font-semibold">
        Notifications
      </div>

      {notifications.length === 0 ? (
        <p className="p-4 text-sm text-gray-500">
          No notifications
        </p>
      ) : (
        <div className="max-h-80 overflow-y-auto">
          {notifications.map(n => (
            <div
              key={n.id}
              className={`p-3 border-b text-sm ${
                n.isRead ? "bg-white" : "bg-green-50"
              }`}
            >
              <p>{n.message}</p>
              <p className="text-xs text-gray-500 mt-1">
  {new Date(n.createdAt).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })}
</p>

            </div>
          ))}
        </div>
      )}
    </div>
  )}
</div>

  {/* 1️⃣ Show / Hide Shop Approvals — ALWAYS VISIBLE */}
  <button
    type="button"
    onClick={() => setShowShopApproval(prev => !prev)}
    className="px-4 py-2 bg-indigo-600 text-white rounded-lg flex items-center gap-2"
  >
    <Building className="w-4 h-4" />
    {showShopApproval ? 'Hide Shop Approvals' : 'Show Shop Approvals'}
  </button>

  {/* 2️⃣ Back */}
  <BackButton
   onClick={() => {
    if (typeof goBack === "function") {
      // 🔁 impersonation mode
      goBack();
    } else if (typeof setCurrentView === "function") {
      // 🔁 normal navigation
      setCurrentView("master");
    }
  }}
  />

  {/* 3️⃣ Logout */}
  <button onClick={handleLogout} className="px-4 py-2 bg-red-600 text-white rounded-lg">
  Logout
</button>

</div>

          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Shopkeeper Approval Section - Only for User */}
        {showShopApproval && (
          <>
            {/* Pending Approvals */}
            <div className="bg-white rounded-xl border p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Pending Shopkeeper Approvals
              </h2>
              
              {pendingShops.length === 0 ? (
                <div className="text-center py-12">
                  <Building className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No pending approvals</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3">Shop Name</th>
                        <th className="text-left py-3">Category</th>
                        <th className="text-left py-3">Contact</th>
                        <th className="text-left py-3">Registered</th>
                        <th className="text-left py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingShops.map(shop => (
                        <tr key={shop._id} className="border-b hover:bg-gray-50">
                          <td className="py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                                <Building className="w-5 h-5 text-yellow-600" />
                              </div>
                              <span className="font-medium">{shop.name}</span>
                            </div>
                          </td>
                          <td className="py-4">{shop.category}</td>
                          <td className="py-4">
                            <div className="text-sm">
                              <p>{shop.email}</p>
                              <p className="text-gray-500">{shop.phone}</p>
                            </div>
                          </td>
                          <td className="py-4 text-sm">{shop.timestamp}</td>
                          <td className="py-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  if (isImpersonationMode) return;
                                  handleApprove(shop._id);
                                }}
                                className="px-4 py-2 bg-green-100 text-green-600 rounded-lg flex items-center gap-2"
                              >
                                <CheckCircle className="w-4 h-4" />
                                Allow
                              </button>
                            
                              <button
                                onClick={() => {
                                  if (isImpersonationMode) return;
                                  handleReject(shop._id);
                                }}
                                className="px-4 py-2 bg-red-100 text-red-600 rounded-lg flex items-center gap-2"
                              >
                                <XCircle className="w-4 h-4" />
                                Not Allow
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Approved Shops */}
            <div className="bg-white rounded-xl border p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Approved Shopkeepers</h2>
              
              {approvedShops.length === 0 ? (
                <div className="text-center py-12">
                  <Building className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No approved shopkeepers</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3">Shop Name</th>
                        <th className="text-left py-3">Category</th>
                        <th className="text-left py-3">Contact</th>
                        <th className="text-left py-3">Approved On</th>
                        <th className="text-left py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {approvedShops.map(shop => (
                        <tr key={shop._id} className="border-b hover:bg-gray-50">
                          <td className="py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                <Building className="w-5 h-5 text-green-600" />
                              </div>
                              <span className="font-medium">{shop.name}</span>
                            </div>
                          </td>
                          <td className="py-4">{shop.category}</td>
                          <td className="py-4">
                            <div className="text-sm">
                              <p>{shop.email}</p>
                              <p className="text-gray-500">{shop.phone}</p>
                            </div>
                          </td>
                          <td className="py-4 text-sm">{shop.approvedAt || 'N/A'}</td>
                          <td className="py-4">
                            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                              Approved
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* Regular User Demand Management */}
        <div className="bg-white rounded-xl border p-6 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {isAdmin ? 'All Demands' : 'Your Demands'}
              </h2>
              <p className="text-gray-600">
                {isAdmin ? 'Manage all demand requests' : 'Create and manage your demand requests'}
              </p>
            </div>
            <div className="flex gap-3">
 

  {/* Create New Demand Button (existing logic) */}
  <button
    onClick={() => {
      if (isImpersonationMode) return;
      setShowCreateForm(true);
    }}
    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2"
  >
    <PlusCircle className="w-5 h-5" />
    Create New Demand
  </button>
</div>

          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search demands..."
                className="w-full pl-10 pr-4 py-3 border rounded-lg"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              className="px-4 py-3 border rounded-lg"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="expired">Expired</option>
            </select>

            <input
  type="date"
  value={selectedDate}
  onChange={(e) => setSelectedDate(e.target.value)}
  className="border px-3 py-2 rounded-lg text-sm"
/>
  



<select
  value={timeOrder}
  onChange={(e) => setTimeOrder(e.target.value)}
  className="border px-3 py-2 rounded-lg text-sm"
>
  <option value="desc">Latest Time</option>
  <option value="asc">Oldest Time</option>
</select>


  <select
  value={limit}
  onChange={(e) => setLimit(Number(e.target.value))}
  className="border px-3 py-2 rounded-lg text-sm"
>
  <option value={10}>10 Demands</option>
  <option value={20}>20 Demands</option>
  <option value={30}>30 Demands</option>
</select>


            <div className="text-right">
              <p className="text-sm text-gray-600">Total: {demands.length}</p>
            </div>
          </div>
        </div>



        

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDemands.length === 0 ? (
            <div className="col-span-full bg-white rounded-xl border p-12 text-center">
              <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Demands Found</h3>
              <button
              onClick={() => {
                 if (isImpersonationMode) return;
                setShowCreateForm(true);
              }}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg"
              >
                Create First Demand
              </button>
            </div>
          ) : (
           uniqueDateDemands.map(demand => (
              <div key={demand.id} className="bg-white rounded-xl border shadow-sm hover:shadow-md transition-shadow">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(demand)}`}>
                        {getStatusText(demand)}
                      </span>
                    <span className="text-sm text-gray-700 font-medium ml-2">
  Created: {formatIndianDateTime(
    demand.createdAtTimestamp || demand.createdAt
  )}
</span>
                    </div>
                    <span className="text-sm font-medium text-blue-600">{demand.offers?.length || 0} offers</span>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 mb-3">{demand.title}</h3>


                  {demand.quantity && (
  <div className="flex items-center gap-2 mb-2">
    <Package className="w-4 h-4 text-gray-400" />
    <span className="text-sm">Quantity: {demand.quantity}</span>
  </div>
)}

                  
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">Price: {demand.price}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                     <span className="text-sm">
                      Deadline: {formatIndianDateTime(demand.deadline)}
                      </span>
                    </div>

                    {demand.deliveryRequestBefore && (
  <div className="flex items-center gap-2">
    <Calendar className="w-4 h-4 text-orange-400" />
    <span className="text-sm">
      Delivery before:  {formatIndianDateTime(demand.deliveryRequestBefore)}
    </span>
  </div>
)}

                    
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className={`text-sm ${Date.now() > demand.deadlineTimestamp ? 'text-red-600' : 'text-green-600'}`}>
                        {Date.now() > demand.deadlineTimestamp ? 'Deadline Passed' : 'Accepting Offers'}
                      </span>
                    </div>



                  </div>

                  <div className="flex gap-3">
                    <button
  onClick={() => {
    // 🔹 is card ki date nikalo
    const cardDate = new Date(demand.createdAt)
      .toISOString()
      .split("T")[0];

    // 🔹 same date ke saare demands nikalo
    const sameDateDemands = filteredDemands.filter(d => {
      const dDate = new Date(d.createdAt)
        .toISOString()
        .split("T")[0];

      return dDate === cardDate;
    });

    // 🔹 modal ke liye set karo
    setSelectedDateDemands(sameDateDemands);
    setShowDemandListModal(true);
  }}
  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center justify-center gap-2"
>
  <Eye className="w-4 h-4" />
  Demand Lists
</button>

                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Offers Received Section */}
        {demands.some(d => d.offers && d.offers.length > 0) && (
          <div className="mt-12 bg-white rounded-xl border p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Offers Received</h2>
            
            <div className="space-y-6">
              {demands.map(demand => {
                // deadline se pehle offers mat dikhao
if (Date.now() < demand.deadlineTimestamp) return null;

                if (!demand.offers || demand.offers.length === 0) return null;
                
                return (
                  <div key={demand.id} className="border rounded-lg p-6">                   
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-bold text-lg">{demand.title}</h3>
                      <span className="text-sm text-gray-500">
                        {demand.offers.length} offer{demand.offers.length > 1 ? 's' : ''}
                      </span>
                    </div>
                    
                    <div className="space-y-4">
                      
                     {[...demand.offers]
  .sort((a, b) => Number(a.rate) - Number(b.rate))
  .map((offer, index) => (

                        <div key={index} className="border-l-4 border-green-500 pl-4 py-4 bg-green-50 rounded-r-lg">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <p className="font-medium text-gray-900"> {index + 1}.{offer.shopName}</p>
                              <p className="text-sm text-gray-600">{offer.shopCategory}</p>
                            </div>
                            <span className="text-sm text-gray-500">{offer.createdAt}</span>
                          </div>
                          
                          <div className="grid md:grid-cols-2 gap-4 mb-3">
                            <div>
                              <p className="text-sm text-gray-500">Quantity</p>
                              <p className="font-medium">{offer.quantity}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Rate/Price</p>
                              <p className="font-medium">{offer.rate}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Delivery Date/Time</p>
                              <p className="font-medium">{offer.deliveryDate} {offer.deliveryTime} </p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-500">Contact</p>
                              <p className="font-medium text-sm">{offer.shopPhone}</p>
                            </div>
                          </div>
                          
                          {offer.remarks && (
                            <div className="mb-3">
                              <p className="text-sm text-gray-500">Remarks:</p>
                              <p className="text-gray-700">{offer.remarks}</p>
                            </div>
                          )}



                          {/* 🖼️ OFFER IMAGE */}
{typeof offer.image === "string" &&
 offer.image.startsWith("data:image") && (
  <div className="mt-2">
    <img
      src={offer.image}
      alt="Offer"
      className="w-32 h-32 object-cover rounded border cursor-pointer"
      onClick={() =>  setPreviewImage(offer.image)}
    />
  </div>
)}

                          
                  
  <div className="flex gap-3 pt-3 border-t">
  



  <button
  type="button"
  onClick={async () => {
    if (isImpersonationMode) return;
    await handleAcceptOffer(offer); // frontend जैसा है
  }}
  className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm"
>
  Accept Offer
</button>

<button
  type="button"
  onClick={async () => {
    if (isImpersonationMode) return;
    await handleRejectOffer(offer);
  }}
  className="px-4 py-2 bg-red-100 text-red-600 rounded-lg text-sm"
>
  Reject Offer
</button>


{offer.status === "accepted" && (
  <p className="mt-2 text-green-700 font-semibold">Accepted</p>
)}

{offer.status === "rejected" && (
  <p className="mt-2 text-red-600 font-semibold">Rejected</p>
)}


</div>


                        </div>
                      ))}
                      
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {showCreateForm && (
  <DemandForm
    currentUser={currentUser}
    onClose={() => setShowCreateForm(false)}
    onSuccess={() => {
      loadDemands();              // 🔄 dashboard refresh
      setShowCreateForm(false);   // ❌ modal close
    }}
  />
)}

      {selectedDemand && (
        <DemandDetailsModal
          demand={selectedDemand}
          onClose={() => setSelectedDemand(null)}
        />
      )}




      {showDemandListModal && (
  <DemandListModal
    demands={selectedDateDemands}
    onClose={() => setShowDemandListModal(false)}
    onSelectDemand={(demand) => {
      setShowDemandListModal(false);
      setSelectedDemand(demand);
    }}
  />
)}



{previewImage && (
  <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
    <div className="bg-white p-4 rounded-xl max-w-2xl relative">
      <button
        className="absolute top-2 right-2 text-red-600 font-bold"
        onClick={() => setPreviewImage(null)}
      >
        ✕
      </button>

      <img
        src={previewImage}
        alt="Preview"
        className="max-h-[80vh] rounded-lg"
      />
    </div>
  </div>
)}


    </div>
  );
}



