document.addEventListener("DOMContentLoaded", async () => {
  const emailTarget = document.getElementById("email-target");

  try {
    const token = localStorage.getItem("authToken");
    if (!token) throw new Error("No auth token");

    const res = await fetch("/api/account/email", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (data.success && data.email) {
      emailTarget.textContent = data.email;
    } else {
      emailTarget.textContent = "Email not found";
    }
  } catch (err) {
    console.error("Error fetching email:", err);
    emailTarget.textContent = "guest@example.com"; // fallback
  }

  // Show default order
  const order = {
    items: [
      { name: "Espresso", price: 3.00 },
      { name: "Croissant", price: 2.50 },
    ],
    total: 5.50
  };

  const itemsContainer = document.getElementById("order-items");
  const totalSpan = document.getElementById("order-total");

  if (order.items?.length) {
    order.items.forEach(item => {
      const li = document.createElement("li");
      li.textContent = `${item.name} - $${item.price.toFixed(2)}`;
      itemsContainer.appendChild(li);
    });
    totalSpan.textContent = `$${order.total?.toFixed(2) || "0.00"}`;
  }
});
