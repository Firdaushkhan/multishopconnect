const API_URL = `${process.env.REACT_APP_API_URL}/api`;

/* ================= CREATE ADMIN ================= */
export async function createAdmin(currentUser, adminData) {
  const res = await fetch(`${API_URL}/admin/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      currentUserRole: currentUser.role,
      ...adminData,
    }),
  });

  const data = await res.json();

  console.log("RAW RESPONSE:", data);

  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

/* ================= FETCH ADMINS ================= */
export async function fetchAdmins(currentUser) {
  if (currentUser.role !== "master") {
    throw new Error("Only master can fetch admins");
  }

  const res = await fetch(`${API_URL}/admin/admins?role=master`);

  if (!res.ok) {
    throw new Error("Failed to fetch admins");
  }

  return res.json();
}

/* ================= CREATE USER BY ADMIN ================= */
export async function createUserByAdmin(currentUser, userData) {
  const res = await fetch(`${API_URL}/admin/create-user`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      currentUserRole: currentUser.role,
      ...userData,
    }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "User creation failed");
  }

  return res.json();
}

/* ================= UPDATE USER STATUS ================= */
export async function updateUserStatus(currentUser, userId, status) {
  const res = await fetch(`${API_URL}/admin/update-user-status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      currentUserRole: currentUser.role,
      userId,
      status,
    }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "Status update failed");
  }

  return res.json();
}

/* ================= FETCH ALL USERS ================= */
export async function fetchAllUsers(currentUser) {
  if (currentUser.role !== "master") {
    throw new Error("Only master can fetch users");
  }

  const res = await fetch(`${API_URL}/admin/all-users?role=master`);

  if (!res.ok) {
    throw new Error("Failed to fetch users");
  }

  return res.json();
}

/* ================= FETCH SHOPKEEPERS ================= */
export const fetchShopkeepers = async () => {
  const res = await fetch(`${API_URL}/users/shopkeepers`);

  if (!res.ok) {
    throw new Error("Failed to fetch shopkeepers");
  }

  return res.json();
};

/* ================= FETCH ALL DEMANDS ================= */
export const fetchAllDemands = async () => {
  const res = await fetch(`${API_URL}/demands`);

  if (!res.ok) {
    throw new Error("Failed to fetch demands");
  }

  return res.json();
};