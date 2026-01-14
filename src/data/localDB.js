export function getDB() {
  const db = localStorage.getItem('shop-connect-db');
  if (!db) {
    const initialDB = {
      users: [
        
      ],
      shopkeepers: [],
      demands: [],
      offers: [],
      messages: []
    };
    localStorage.setItem('shop-connect-db', JSON.stringify(initialDB));
    return initialDB;
  }
  return JSON.parse(db);
}

export function saveDB(newDB) {
  localStorage.setItem('shop-connect-db', JSON.stringify(newDB));
}

// USER FUNCTIONS
export function registerUser(user) {
  const db = getDB();
  db.users.push({ 
    id: Date.now(), 
    ...user,
    createdAt: new Date().toLocaleString()
  });
  saveDB(db);
  return true;
}

export function login(email, password, role) {
  const db = getDB();
  
  if (role === 'shopkeeper') {
    const shop = db.shopkeepers.find(s => s.email === email && s.password === password);
    if (shop && !shop.allowed) return null;
    return shop;
  }
  
  return db.users.find(u => u.email === email && u.password === password && u.role === role);
}

// DEMAND FUNCTIONS
export function createDemand(demand) {
  const db = getDB();
  
  // Convert deadline to timestamp
  const deadlineTimestamp = new Date(demand.deadline).getTime();
  
  const newDemand = {
    id: Date.now(),
    userId: demand.userId,
    userName: demand.userName,
    userEmail: demand.userEmail,
    title: demand.title,
    price: demand.price,
    deadline: demand.deadline,
    deadlineTimestamp: deadlineTimestamp,
    description: demand.description,
    status: 'active',
    createdAt: new Date().toLocaleString(),
    offers: []
  };
  
  db.demands.push(newDemand);
  saveDB(db);
  
  // Send to all approved shopkeepers
  const approvedShops = db.shopkeepers.filter(s => s.allowed);
  approvedShops.forEach(shop => {
    db.messages.push({
      id: Date.now(),
      type: 'demand',
      demandId: newDemand.id,
      senderId: demand.userId,
      receiverId: shop.id,
      senderRole: 'user',
      text: `New demand: ${demand.title}`,
      time: new Date().toLocaleTimeString(),
      date: new Date().toLocaleDateString(),
      read: false
    });
  });
  
  saveDB(db);
  return newDemand;
}

export function getUserDemands(userId) {
  const db = getDB();
  return db.demands.filter(d => d.userId === userId).reverse();
}

export function getAllDemands() {
  const db = getDB();
  return db.demands.reverse();
}

export function getDemandById(demandId) {
  const db = getDB();
  return db.demands.find(d => d.id === demandId);
}

// OFFER FUNCTIONS
export function createOffer(offer) {
  const db = getDB();
  const demand = db.demands.find(d => d.id === offer.demandId);
  
  // Check if demand is active (before deadline)
  if (!demand || Date.now() > demand.deadlineTimestamp) {
    return { error: 'Demand deadline has passed' };
  }
  
  // Check if shopkeeper already submitted offer
  const existingOffer = db.offers.find(o => 
    o.demandId === offer.demandId && o.shopId === offer.shopId
  );
  
  if (existingOffer) {
    return { error: 'Already submitted offer for this demand' };
  }
  
  const newOffer = {
    id: Date.now(),
    demandId: offer.demandId,
    demandTitle: offer.demandTitle,
    shopId: offer.shopId,
    shopName: offer.shopName,
    shopEmail: offer.shopEmail,
    shopPhone: offer.shopPhone,
    shopCategory: offer.shopCategory,
    quantity: offer.quantity,
    rate: offer.rate,
    deliveryDate: offer.deliveryDate,
    deliveryTime: offer.deliveryTime,
    remarks: offer.remarks,
    image: offer.image,
    status: 'pending',
    submittedAt: new Date().toLocaleString()
  };
  
  db.offers.push(newOffer);
  
  // Add to demand offers
  if (demand) {
    demand.offers.push(newOffer);
  }
  
  // Notify user
  db.messages.push({
    id: Date.now(),
    type: 'offer',
    demandId: offer.demandId,
    senderId: offer.shopId,
    receiverId: demand.userId,
    senderRole: 'shop',
    text: `New offer for: ${offer.demandTitle}`,
    time: new Date().toLocaleTimeString(),
    date: new Date().toLocaleDateString(),
    read: false
  });
  
  saveDB(db);
  return newOffer;
}

export function getShopkeeperOffers(shopId) {
  const db = getDB();
  return db.offers.filter(o => o.shopId === shopId);
}

export function getDemandOffers(demandId) {
  const db = getDB();
  return db.offers.filter(o => o.demandId === demandId);
}

// SHOPKEEPER FUNCTIONS
export function registerShopkeeper(shop) {
  const db = getDB();
  db.shopkeepers.push({ 
    id: Date.now(), 
    ...shop, 
    timestamp: new Date().toLocaleString(),
    allowed: false,
    status: 'pending'
  });
  saveDB(db);
  return true;
}

export function approveShopkeeper(shopId) {
  const db = getDB();
  const shop = db.shopkeepers.find(s => s.id === shopId);
  if (shop) {
    shop.allowed = true;
    shop.status = 'active';
    shop.approvedAt = new Date().toLocaleString();
    saveDB(db);
  }
  return shop;
}

export function rejectShopkeeper(shopId) {
  const db = getDB();
  const shop = db.shopkeepers.find(s => s.id === shopId);
  if (shop) {
    shop.allowed = false;
    shop.status = 'rejected';
    saveDB(db);
  }
  return shop;
}

export function getShopkeeperDemands(shopId) {
  const db = getDB();
  const allDemands = db.demands;
  
  // Get demands that are active (before deadline)
  const activeDemands = allDemands.filter(demand => 
    Date.now() < demand.deadlineTimestamp
  );
  
  return activeDemands.reverse();
}

// MESSAGE FUNCTIONS
export function getShopkeeperMessages(shopId) {
  const db = getDB();
  return db.messages.filter(m => 
    m.receiverId === shopId || m.senderId === shopId
  ).reverse();
}

export function getUserMessages(userId) {
  const db = getDB();
  return db.messages.filter(m => 
    m.receiverId === userId || m.senderId === userId
  ).reverse();
}

export function markMessageAsRead(messageId) {
  const db = getDB();
  const message = db.messages.find(m => m.id === messageId);
  if (message) {
    message.read = true;
    saveDB(db);
  }
}

// ADMIN FUNCTIONS
export function getPendingShopkeepers() {
  const db = getDB();
  return db.shopkeepers.filter(s => s.status === 'pending');
}

export function getAllUsers() {
  const db = getDB();
  return db.users.filter(u => u.role !== 'admin' && u.role !== 'master');
}

// OLD FUNCTIONS (FOR COMPATIBILITY)
export function sendMessage(senderRole, senderId, receiverId, text, shopId) {
  const db = getDB();
  db.messages.push({
    id: Date.now(),
    senderRole,
    senderId,
    receiverId,
    shopId,
    text,
    time: new Date().toLocaleTimeString(),
    read: false
  });
  saveDB(db);
}

export function getChat(userId, shopId) {
  const db = getDB();
  return db.messages.filter(
    m => (m.senderId === userId && m.senderId === shopId) || (m.senderId === shopId && m.receiverId === userId)
  );
}

export function getShopRequests(shopId) {
  const db = getDB();
  return db.messages.filter(m => m.receiverId === shopId && m.type === 'demand');
}


export function addNotification(notification) {
  const db = getDB();
  db.notifications = db.notifications || [];
  db.notifications.push(notification);
  saveDB(db);
}

export function getMyNotifications(userId) {
  const db = getDB();
  return (db.notifications || []).filter(
    n => n.toId === userId && !n.isRead
  );
}
