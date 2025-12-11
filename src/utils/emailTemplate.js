// emailTemplate.js
const fs = require("fs");
const path = require("path");

function generateEmailHTML(charge, orderItems = []) {
  const logoBase64 = fs.readFileSync(path.join(__dirname, "cafeTimeWithBorder.png")).toString("base64");

  const subtotal = charge.metadata?.subtotal ?? "0.00";
  const discount = charge.metadata?.discount ?? "0.00";
  const tax = charge.metadata?.tax ?? "0.00";
  const amount = (charge.amount / 100).toFixed(2);

  const itemsHTML = orderItems.length
    ? orderItems.map(item => {
        const qty = item.quantity || 1;
        const unit = Number(item.unitPrice || 0).toFixed(2);
        const total = Number(item.totalPrice || 0).toFixed(2);
        return `
          <div style="padding: 10px; background: #fff; border-radius: 5px; margin-bottom: 5px;">
            ${item.name} (x${qty}) — $${unit} each  
            <br/>
            <strong>Line Total:</strong> $${total}
          </div>
        `;
      }).join("")
    : `<div>No items found.</div>`;

  const date = new Date(charge.created * 1000).toLocaleString("en-US", {
    dateStyle: "long",
    timeStyle: "short",
  });

  return `
  <div style="font-family: Arial, sans-serif; background: #f8f0e5; padding: 30px; color: #4b2e2e;">
    <div style="text-align: center;">
      <img src="cid:logo" alt="CafeTime Logo" width="120" style="margin-bottom: 20px;" />
      <h1 style="margin: 0; font-size: 28px; color: #6b3f3f;">CafeTime</h1>
      <h2 style="font-size: 20px; margin-top: 10px;">Receipt Confirmation</h2>
      <p style="margin-top: 5px;">Thank you for your order! Your payment was successful.</p>
    </div>

    <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;" />

    <p><strong>Amount Paid:</strong> $${amount}</p>
    <p><strong>Card:</strong> ${charge.payment_method_details.card.brand.toUpperCase()} ending in ${charge.payment_method_details.card.last4}</p>
    <p><strong>Confirmation ID:</strong> ${charge.id}</p>
    <p><strong>Order Date:</strong> ${date}</p>

    <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;" />

    <h3 style="text-align:center;">Your Order</h3>
    ${itemsHTML}

    <div style="padding: 10px; background: #fff; border-radius: 5px; font-weight: bold; margin-top: 10px;">
      Subtotal: $${subtotal}<br/>
      Discount: -$${discount}<br/>
      Tax: $${tax}<br/>
      Shipping: Free<br/>
      <span style="font-size: 16px;">Total Paid: $${amount}</span>
    </div>

    <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;" />

    <p style="font-size: 12px; text-align: center;">
      If you have any questions, reply directly to this email.
    </p>

    <p style="text-align: center; font-size: 10px; color: #aaa;">
      CafeTime © ${new Date().getFullYear()}
    </p>
  </div>
  `;
}

module.exports = generateEmailHTML;
