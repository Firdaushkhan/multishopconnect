const API = `${process.env.REACT_APP_API_URL}/api/offers`;

// 🔥 SHOPKEEPER → fetch his submitted offers
export async function fetchShopOffers(shopId) {
  const res = await fetch(`${API}/shop/${shopId}`);

  if (!res.ok) throw new Error("Fetch shop offers failed");
  return await res.json();
}

// 🔥 CREATE OFFER (already using)
export async function createOffer(offer) {
  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(offer),
  });

  if (!res.ok) throw new Error("Create offer failed");
  return await res.json();
}




export async function acceptOffer(offerId) {
  const res = await fetch(
   `${process.env.REACT_APP_API_URL}/api/offers/accept/${offerId}`,
    { method: "PATCH" }
  );

  if (!res.ok) throw new Error("Accept offer failed");
  return await res.json();
}

export async function rejectOffer(offerId) {
  const res = await fetch(
    `${process.env.REACT_APP_API_URL}/api/offers/reject/${offerId}`,
    { method: "PATCH" }
  );

  if (!res.ok) throw new Error("Reject offer failed");
  return await res.json();
}


// 🔥 USER → fetch offers received on his demands
export async function fetchUserOffers(userId) {
  const res = await fetch(`${process.env.REACT_APP_API_URL}/api/offers/user/${userId}`);

  if (!res.ok) throw new Error("Fetch user offers failed");
  return await res.json();
}
