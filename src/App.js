import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import UserDashboard from './components/UserDashboard';
import ShopDashboard from './components/ShopDashboard';
import AdminDashboard from './components/AdminDashboard';
import MasterDashboard from './components/MasterDashboard';
import InternDashboard from "./components/InternDashboard";
//import { getDB } from './data/localDB';
import socket from "./socket";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./utils/toast";




export default function App() {
  const [currentView, setCurrentView] = useState('landing');
  const [currentUser, setCurrentUser] = useState(null);
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [loggedInUser, setLoggedInUser] = useState(null);





  useEffect(() => {
  const session = localStorage.getItem('shop-connect-session');
  if (session) {
    const user = JSON.parse(session);
    setCurrentUser(user);
    setLoggedInUser(user); // ✅ THIS WAS MISSING
    
    // 🔥 MASTER always restores to master dashboard
    if (user.role === "master") {
      setCurrentView("master");
    } else {
      setCurrentView(user.role);
    }
  }
}, []);



  

useEffect(() => {
  console.log("🧪 SOCKET CONNECTED?", socket.connected);

  socket.on("connect", () => {
    console.log("🟢 SOCKET CONNECT EVENT FIRED");
  });

 socket.on("notify_shopkeepers", data => {
  console.log("🔥 GLOBAL NOTIFICATION RECEIVED", data);

  const newNotification = {
    id: Date.now(),
    type: "NEW_DEMAND",
    message: data.message,
    title: data.title,
    toRole: "shopkeeper",   // 👈 only role-based
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  const existing =
    JSON.parse(localStorage.getItem("notifications")) || [];

  const updated = [newNotification, ...existing];

  localStorage.setItem("notifications", JSON.stringify(updated));
});


}, []);



  const handleLogout = () => {
    localStorage.removeItem('shop-connect-session');
    setCurrentUser(null);
    setCurrentView('landing');
  };

  const handleLoginSuccess = user => {
  setCurrentUser(user);
  setLoggedInUser(user);
setCurrentUser(user); // temporary, will be replaced

  localStorage.setItem('shop-connect-session', JSON.stringify(user));

  // 🔥 MASTER always goes to master dashboard
  if (user.role === "master") {
    setCurrentView("master");
  } else {
    setCurrentView(user.role);
  }
};

   


 


  
  const renderScreen = () => {

    if (!currentView) return <LandingPage setCurrentView={setCurrentView} />;

    switch (currentView) {
      case 'landing':
        return <LandingPage setCurrentView={setCurrentView} />;
      case 'login':
        return <LoginPage setCurrentView={setCurrentView} onLoginSuccess={handleLoginSuccess} />;
      case 'register':
        return <RegisterPage setCurrentView={setCurrentView} />;
        
      case 'user':
  return (
    <UserDashboard
      currentUser={currentUser}
      logout={handleLogout}
      setCurrentView={setCurrentView}
    />
  );

      case 'shop':
        return <ShopDashboard currentUser={currentUser} logout={handleLogout} />;
      case 'admin':
  return (
    <AdminDashboard
      currentUser={currentUser}
      logout={handleLogout}
      setCurrentView={setCurrentView}

    />
  );

      case 'master':
      return (
        <MasterDashboard
          currentUser={loggedInUser}
          logout={handleLogout}
          setCurrentView={setCurrentView}
        />
      );

     

      case 'intern':
      return (
        <InternDashboard
          currentUser={currentUser}
          logout={handleLogout}
          setCurrentView={setCurrentView}
        />
      );

      default:
        return <LandingPage setCurrentView={setCurrentView} />;
    }
  };

  return (
  <>
    {renderScreen()}

    {/* 🔔 Toast outlet – sirf yahin ek baar */}
    <ToastContainer
      position="top-right"
      autoClose={3000}
      hideProgressBar={false}
      closeOnClick
      pauseOnHover
      draggable
    />
  </>
);

}
