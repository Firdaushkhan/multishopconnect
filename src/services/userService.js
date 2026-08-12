import { getDB, saveDB } from "../data/localDB";

const USE_MONGO = true;

const API_URL = `${process.env.REACT_APP_API_URL}/api/users`;

/* ================= REGISTER ================= */
export async function registerUser(user) {
  if (USE_MONGO) {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user),
    });

    if (!res.ok) throw new Error("Registration failed");

    return await res.json();
  }

  // ⬇ fallback (OLD SYSTEM)
  const db = getDB();

  db.users.push({
    id: Date.now(),
    ...user,
    createdAt: new Date().toLocaleString(),
  });

  saveDB(db);
  return true;
}

/* ================= LOGIN ================= */
export async function loginUser(email, password, role) {
  const res = await fetch(
    `${process.env.REACT_APP_API_URL}/api/auth/login`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, role }),
    }
  );

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "Login failed");
  }

  return await res.json();
}

/* ================= GET USERS ================= */
export async function getUsers() {
  if (USE_MONGO) {
    const res = await fetch(API_URL);

    if (!res.ok) {
      throw new Error("Failed to fetch users");
    }

    return await res.json();
  }

  return getDB().users;
}

/* ================= PENDING SHOPKEEPERS ================= */
export async function fetchPendingShopkeepers() {
  const res = await fetch(
    `${API_URL}/pending-shopkeepers`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch pending shopkeepers");
  }

  return await res.json();
}

/* ================= MASTER STATS ================= */
export async function fetchMasterStats() {
  const res = await fetch(
    `${API_URL}/master-stats`
  );

  if (!res.ok) {
    throw new Error("Failed to fetch master stats");
  }

  return await res.json();
}