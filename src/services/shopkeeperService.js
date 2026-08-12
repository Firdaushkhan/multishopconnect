const API_URL = `${process.env.REACT_APP_API_URL}/api/users`;

export async function registerShopkeeper(shop) {
  const res = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: shop.name,
      email: shop.email,
      password: shop.password,
      phone: shop.phone,
      category: shop.category,
      role: "shopkeeper"
    }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || "Shopkeeper registration failed");
  }

  return await res.json();
}
