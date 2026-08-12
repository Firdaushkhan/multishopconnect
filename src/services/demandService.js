const API = `${process.env.REACT_APP_API_URL}/api/demands`;

// USER creates demand
export async function createDemand(demand) {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(demand)
  });

  if (!res.ok) throw new Error("Create demand failed");
  return await res.json();
}







// SHOPKEEPERS fetch all demands
export async function fetchAllDemands() {
  const res = await fetch(API);
  if (!res.ok) throw new Error("Fetch demands failed");
  return await res.json();
}


// USER fetches own demands
export async function fetchUserDemands(userId) {
  const res = await fetch(`${process.env.REACT_APP_API_URL}/api/demands/user/${userId}`);
  if (!res.ok) throw new Error("Fetch user demands failed");
  return await res.json();
}




