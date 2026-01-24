export async function createAdmin(currentUser, adminData) {
  const res = await fetch("http://localhost:5000/api/admin/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      currentUserRole: currentUser.role,
      ...adminData
    })
  });

  const data = await res.json();
  console.log("RAW RESPONSE:", data);

  // 🔥 YE LINE SAB FIX KAREGI
  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data; // ✅ sirf success yahan aayega
}





export async function fetchAdmins(currentUser) {

  // ✅ ROLE CHECK YAHI AATA HAI (TOP OF FUNCTION)
  if (currentUser.role !== "master") {
    throw new Error("Only master can fetch admins");
  }
  const res = await fetch(`http://localhost:5000/api/admin/admins?role=master`

  );

  if (!res.ok) {
    throw new Error("Failed to fetch admins");
  }

  return res.json();
}




export async function createUserByAdmin(currentUser, userData) {
  const res = await fetch("http://localhost:5000/api/admin/create-user", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      currentUserRole: currentUser.role,
      ...userData
    })
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "User creation failed");
  }

  return res.json();
}


export async function updateUserStatus(currentUser, userId, status) {
  const res = await fetch(
    "http://localhost:5000/api/admin/update-user-status",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentUserRole: currentUser.role,
        userId,
        status
      })
    }
  );

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "Status update failed");
  }

  return res.json();
}




export async function fetchAllUsers(currentUser) {
  if (currentUser.role !== "master") {
    throw new Error("Only master can fetch users");
  }

  const res = await fetch(
    "http://localhost:5000/api/admin/all-users?role=master"
  );

  if (!res.ok) {
    throw new Error("Failed to fetch users");
  }

  return res.json();
}


// 🔥 FETCH SHOPKEEPERS (MongoDB)
export const fetchShopkeepers = async () => {
  const res = await fetch("http://localhost:5000/api/users/shopkeepers");

  if (!res.ok) {
    throw new Error("Failed to fetch shopkeepers");
  }

  return res.json();
};


// 🔥 FETCH ALL DEMANDS (MongoDB)
export const fetchAllDemands = async () => {
  const res = await fetch("http://localhost:5000/api/demands");

  if (!res.ok) {
    throw new Error("Failed to fetch demands");
  }

  return res.json();
};
