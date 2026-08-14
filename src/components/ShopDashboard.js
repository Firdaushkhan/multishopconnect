import React, { useEffect, useState } from 'react';
import { Package, Send, Clock, DollarSign, Calendar, User, MessageSquare, Upload, Image, Bell, Boxes } from 'lucide-react';
import { getDB } from "../data/localDB";

import BackButton from './BackButton';
import socket from "../socket"
import { addNotification, getMyNotifications } from "../data/localDB";
import { compressImage } from "../utils/compressImage";
import { registerUser, loginUser } from "../services/userService";
import { fetchAllDemands } from "../services/demandService";
import { createOffer } from "../services/offerService";
import { fetchShopOffers } from "../services/offerService";
import { formatIndianDateTime } from "../utils/dateTime";



export default function ShopDashboard({ currentUser, logout, setCurrentView }) {
  const [demands, setDemands] = useState([]);
  const [myOffers, setMyOffers] = useState([]);
  const [selectedDemand, setSelectedDemand] = useState(null);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);

  
  // Offer form states
  const [quantity, setQuantity] = useState('');
  const [rate, setRate] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryTime, setDeliveryTime] = useState('');
  const [remarks, setRemarks] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;
  const [imageBase64, setImageBase64] = useState("");



  useEffect(() => {
  if (!currentUser) return;

  const loadNotifications = async () => {
    try {
      // 🔥 1️⃣ DB se fresh notifications
      const res = await fetch(
        `${process.env.REACT_APP_API_URL}/api/notifications/shopkeeper/${currentUser.id}`
      );
      const dbNotifications = await res.json();

      // 🔥 2️⃣ Filter (safe)
      const filtered = dbNotifications.filter(
        n =>
          (n.type === "NEW_DEMAND" || n.type === "OFFER_STATUS") &&
          n.toRole === "shopkeeper"
      );

      // 🔥 3️⃣ State update
      setNotifications(filtered);

      // 🔥 4️⃣ localStorage sync (overwrite old)
      localStorage.setItem("notifications", JSON.stringify(filtered));
    } catch (err) {
      console.error("Failed to load shopkeeper notifications", err);

      // ❗ fallback (tumhara old logic)
      const saved =
        JSON.parse(localStorage.getItem("notifications")) || [];

      setNotifications(
        saved.filter(
          n =>
            (n.type === "NEW_DEMAND" || n.type === "OFFER_STATUS") &&
            n.toRole === "shopkeeper"
        )
      );
    }
  };

  loadNotifications();
}, [currentUser]);









  useEffect(() => {
  loadData();
  const interval = setInterval(loadData, 3000);
  return () => clearInterval(interval);
}, []);

const loadData = async () => {
  try {
    // 🔥 1️⃣ DEMANDS FROM MONGO
    const demands = await fetchAllDemands();

    const activeDemands = demands.filter(
      d => Date.now() < d.deadlineTimestamp
    );

    setDemands(activeDemands);

    // 🔥 2️⃣ OFFERS FROM MONGO (ONLY ONE SOURCE)
    const offers = await fetchShopOffers(currentUser.id);
    setMyOffers(offers);

  } catch (err) {
    console.error("Failed to load shopkeeper data", err);
  }
};


  const hasSubmittedOffer = (demandId) => {
    return myOffers.some(offer => offer.demandId === demandId);
  };

  


  const openOfferForm = (demand) => {
    setSelectedDemand(demand);
    // Reset form
    setQuantity('');
    setRate('');
    setDeliveryDate('');
    setDeliveryTime('');
    setRemarks('');
    setImageFile(null);
    setImagePreview('');
    setShowOfferForm(true);
  };




const submitOffer = () => {

  // ✅ ADD THIS HERE (TOP)
  if (Number(quantity) !== Number(selectedDemand?.quantity)) {
    alert("Quantity must exactly match the user's quantity.");
    return;
  }

  if (!quantity || !rate || !deliveryDate) {
    alert("Please fill all required fields");
    return;
  }

  setLoading(true);

  const sendOfferData = (imageData) => {
    const offer = {
      demandId: selectedDemand.id,
      demandTitle: selectedDemand.title,
      userId: selectedDemand.userId,
      shopId: currentUser.id,
      shopName: currentUser.name,
      shopEmail: currentUser.email,
      quantity,
      rate,
      deliveryDate,
      deliveryTime,
      remarks,
      image: imageBase64 || "",
      createdAt: new Date().toLocaleString(),
    };

    const result = createOffer(offer);

    if (result?.error) {
      alert(result.error);
      setLoading(false);
      return;
    }

    // 🔔 USER NOTIFICATION
   socket.emit("offer_sent", {
  userId: selectedDemand.userId,
  shopkeeperId: currentUser.id,
  offerId: result._id,              // 🔥 VERY IMPORTANT
  message: "You received a new offer",


      image: imageBase64, 
    });

    setLoading(false);
    setShowOfferForm(false);
    loadData();
  };

  if (imageFile) {
    const reader = new FileReader();
    reader.onloadend = () => {
      sendOfferData(reader.result);
    };
    reader.readAsDataURL(imageFile);
  } else {
    sendOfferData("");
  }
};


  

    
useEffect(() => {
  if (!currentUser) return;

  console.log("🔌 Connecting socket for shopkeeper");

  if (!socket.connected) {
    socket.connect();
  }

  // ✅ ADD THIS GUARD (MOST IMPORTANT)
  if (!socket._registeredShopkeeper) {
    socket.emit("register", {
      id: currentUser.id,
      role: "shopkeeper",
    });
    socket._registeredShopkeeper = true; // 👈 prevents duplicate register
  }

  socket.on("notify_shopkeepers", data => {
    console.log("🔔 SHOPKEEPER NOTIFICATION RECEIVED:", data);

    const newNotification = {
      id: Date.now(),
      toId: currentUser.id,
      toRole: "shopkeeper",
      type: data.type || "NEW_DEMAND",
      message: data.message,
      createdAt: new Date().toISOString(),
      isRead: false,
    };

    setNotifications(prev => {
      const updated = [newNotification, ...prev];
      localStorage.setItem("notifications", JSON.stringify(updated));
      return updated;
    });

    // ✅ THIS IS THE MISSING PART
  if (data.type === "OFFER_STATUS") {
    loadData(); // reload offers / demands
  }

  });

  
  return () => {
    socket.off("notify_shopkeepers");
  };
}, [currentUser]);




  const isDemandActive = (demand) => {
    return Date.now() < demand.deadlineTimestamp;
  };

  const handleImageChange = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  if (file.size > 5 * 1024 * 1024) {
    alert("Image too large. Max 5MB allowed.");
    return;
  }

  const reader = new FileReader();
  reader.onloadend = () => {
    setImagePreview(reader.result); // preview
    setImageBase64(reader.result);  // 🔥 main data
    setImageFile(file);             // optional
  };
  reader.readAsDataURL(file);
};



const formatDateTime = (dateValue) => {
  if (!dateValue) return "-";

  const date = new Date(dateValue);

  if (isNaN(date.getTime())) return dateValue;

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
};

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold">Shopkeeper Dashboard</h1>
                <p className="text-xs text-gray-500">{currentUser.name}</p>
              </div>
            </div>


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
              key={n._id || n.id}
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
            <button 
              onClick={logout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Demands</p>
                <p className="text-3xl font-bold">{demands.length}</p>
              </div>
              <Package className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Your Offers</p>
                <p className="text-3xl font-bold">{myOffers.length}</p>
              </div>
              <Send className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl border p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pending</p>
                <p className="text-3xl font-bold">
                  {demands.filter(d => !hasSubmittedOffer(d.id)).length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border p-6 mb-8">
          <h2 className="text-xl font-bold mb-6">Active Demands</h2>
          
          <div className="space-y-6">
            {demands.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No active demands available</p>
                <p className="text-sm text-gray-500">New demands will appear here</p>
              </div>
            ) : (
              demands.map(demand => {
                const submitted = hasSubmittedOffer(demand.id);
                const active = isDemandActive(demand);
                
                return (
                  <div key={demand.id} className="border rounded-lg p-6">
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                            {demand.category || 'General'}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-sm ${active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {active ? 'Active' : 'Expired'}
                          </span>
                         <span className="text-sm text-gray-700 font-medium">
  Created: {formatIndianDateTime(
    demand.createdAtTimestamp || demand.createdAt
  )}
</span>
                        </div>
                        
                        <h3 className="text-lg font-bold mb-2">{demand.title}</h3>
                        <p className="text-gray-600 mb-4">{demand.description}</p>



                        {/* 🖼️ DEMAND IMAGE VIEW (TEXT ONLY) */}
{typeof demand.image === "string" &&
 demand.image.startsWith("data:image") && (
  <div className="mt-2">
    <button
      type="button"
      className="text-blue-600 text-sm underline hover:text-blue-800"
      onClick={() => setPreviewImage(demand.image)}
    >
      View Image
    </button>
  </div>
)}


{/* 🚚 Delivery Request Before */}
{demand.deliveryRequestBefore && (
  <p className="text-sm text-gray-700 mb-3">
   <strong>Delivery Request Before:</strong>{" "}
{formatIndianDateTime(demand.deliveryRequestBefore)}
  </p>
)}




                     
  
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-500">Customer</p>
                              <p className="text-sm font-medium">{demand.userName}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4 text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-500">Expected Price</p>
                              <p className="text-sm font-medium">{demand.price}</p>
                            </div>
                          </div>



                          <div className="flex items-center gap-2">
  <Boxes className="w-4 h-4 text-gray-400" />
  <div>
    <p className="text-xs text-gray-500">Quantity</p>
    <p className="text-sm font-medium">{demand.quantity}</p>
  </div>
</div>

                          
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-500">Deadline</p>
                              <p className="text-sm font-medium">
                               {formatIndianDateTime(demand.deadline)}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-500">Status</p>
                              <p className="text-sm font-medium">
                                {active ? 'Accepting Offers' : 'Closed'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="w-full lg:w-auto">
                        {submitted ? (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                            <p className="font-medium text-green-700">Offer Submitted</p>
                            <p className="text-sm text-gray-600 mt-1">You have already submitted an offer</p>
                          </div>
                        ) : (
                          <button
                            onClick={() => openOfferForm(demand)}
                            disabled={!active}
                            className={`w-full px-6 py-3 rounded-lg flex items-center justify-center gap-2 ${active ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                          >
                            <Send className="w-5 h-5" />
                            {active ? 'Submit Offer' : 'Deadline Passed'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-xl font-bold mb-6">Your Submitted Offers</h2>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3">Demand</th>
                  <th className="text-left py-3">Your Offer</th>
                  <th className="text-left py-3">Submitted</th>
                  <th className="text-left py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {myOffers.map(offer => (
                  <tr key={offer._id} className="border-b hover:bg-gray-50">
                    <td className="py-4">
                      <p className="font-medium">{offer.demandTitle}</p>
                    </td>
                    <td className="py-4">
                      <div className="text-sm">
                        <p><strong>Quantity:</strong> {offer.quantity}</p>
                        <p><strong>Rate:</strong> {offer.rate}</p>
                        <p><strong>Delivery:</strong> {offer.deliveryDate}</p>
                      </div>
                    </td>
                    <td className="py-4 text-sm">
  {formatDateTime(offer.submittedAt)}
</td>
                    <td className="py-4">
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">
                        {offer.status}
                      </span>
                    </td>
                  </tr>
                ))}
                
                {myOffers.length === 0 && (
                  <tr>
                    <td colSpan="4" className="py-12 text-center text-gray-500">
                      No offers submitted yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {showOfferForm && selectedDemand && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="border-b p-6">
              <h2 className="text-2xl font-bold text-gray-900">Submit Offer</h2>
              <p className="text-gray-600">Demand: {selectedDemand.title}</p>
            </div>

            <div className="p-6 space-y-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-900 mb-3">Demand Details</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>Customer:</strong> {selectedDemand.userName}</p>
                    <p><strong>Expected Price:</strong> {selectedDemand.price}</p>
                    <p><strong>Quantity:</strong> {selectedDemand.quantity}</p>
                  </div>
                  <div>
                   <p>
                    <strong>Deadline:</strong>{" "}
                       {formatIndianDateTime(selectedDemand.deadline)}
                     </p>
                    {selectedDemand.deliveryRequestBefore && (
                    <p>
                    <strong>Delivery Request Before:</strong>{" "}
                      {formatIndianDateTime(selectedDemand.deliveryRequestBefore)}
                    </p>
                     )}
                    <p><strong>Status:</strong> {isDemandActive(selectedDemand) ? 'Active' : 'Expired'}</p>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity You Can Supply *
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border rounded-lg"
                    placeholder="e.g., 100 units"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rate/Price per unit *
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 border rounded-lg"
                    placeholder="e.g., ₹500 per unit"
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery Date *
                  </label>
                  <input
                    type="date"
                    className="w-full px-4 py-3 border rounded-lg"
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Delivery Time
                  </label>
                  <input
                    type="time"
                    className="w-full px-4 py-3 border rounded-lg"
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Remarks / Description
                </label>
                <textarea
                  className="w-full px-4 py-3 border rounded-lg h-32"
                  placeholder="Add details about your offer..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Image className="w-4 h-4" />
                  Upload Image (Optional)
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    id="image-upload"
                  />
                  <label htmlFor="image-upload" className="cursor-pointer">
                    {imagePreview ? (
                      <div>
                        <img 
                          src={imagePreview} 
                          alt="Preview" 
                          className="max-h-48 mx-auto rounded-lg mb-4"
                        />
                        <p className="text-sm text-gray-600">Click to change image</p>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">Click to upload product image</p>
                      </>
                    )}
                  </label>
                </div>
              </div>

              <div className="bg-green-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Your Shop Details</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>Shop:</strong> {currentUser.name}</p>
                    <p><strong>Contact:</strong> {currentUser.email}</p>
                  </div>
                  <div>
                    <p><strong>Phone:</strong> {currentUser.phone}</p>
                    <p><strong>Category:</strong> {currentUser.category}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t p-6">
              <div className="flex gap-4">
                <button
                  onClick={() => setShowOfferForm(false)}
                  className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                   
                  onClick={submitOffer}
                 disabled={loading}
                  className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Send Offer
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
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
