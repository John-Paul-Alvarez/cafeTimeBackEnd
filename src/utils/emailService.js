// emailService.js
const nodemailer = require("nodemailer");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

/* ----------------------------------------------------------
   Generate PDF Receipt
---------------------------------------------------------- */
function generateReceiptPDF(charge, orderItems = []) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    /* Header */
    doc.fontSize(22).fillColor("#8B4513").text("CafeTime Receipt", { align: "center" });
    doc.moveDown();

    doc.fillColor("black").fontSize(13).text("Thank you for your order!");
    doc.moveDown();

    /* Payment Info */
    const amount = (charge.amount / 100).toFixed(2);
    const subtotal = charge.metadata?.subtotal ?? "0.00";
    const discount = charge.metadata?.discount ?? "0.00";
    const tax = charge.metadata?.tax ?? "0.00";

    doc.fontSize(12).text(`Amount Paid: $${amount}`);
    doc.text(`Card: ${charge.payment_method_details.card.brand.toUpperCase()} ending in ${charge.payment_method_details.card.last4}`);
    doc.text(`Confirmation ID: ${charge.id}`);
    doc.text(`Order Date: ${new Date(charge.created * 1000).toLocaleString()}`);
    doc.moveDown();

    /* Items Ordered */
    doc.fontSize(14).text("Items Ordered:", { underline: true });
    if (orderItems.length > 0) {
      orderItems.forEach((item) => {
        const qty = item.quantity || 1;
        const unit = Number(item.unitPrice || 0).toFixed(2);
        const total = Number(item.totalPrice || 0).toFixed(2);

        doc.fontSize(12).text(
          `• ${item.name} (x${qty}) — $${unit} each — Line Total: $${total}`
        );
      });
    } else {
      doc.fontSize(12).text("• No items found.");
    }

    doc.moveDown();

    /* Summary */
    doc.fontSize(14).text("Order Summary", { underline: true });
    doc.fontSize(12).text(`Subtotal: $${subtotal}`);
    doc.text(`Discount: -$${discount}`);
    doc.text(`Tax: $${tax}`);
    doc.text(`Shipping: Free`);
    doc.text(`Total Paid: $${amount}`);

    doc.end();
  });
}

/* ----------------------------------------------------------
   Build HTML Email Template
---------------------------------------------------------- */
function buildEmailTemplate(charge, orderItems = []) {
  const amount = (charge.amount / 100).toFixed(2);
  const subtotal = charge.metadata?.subtotal ?? "0.00";
  const discount = charge.metadata?.discount ?? "0.00";
  const tax = charge.metadata?.tax ?? "0.00";
  const orderDate = new Date(charge.created * 1000).toLocaleString();
  const card = charge.payment_method_details.card;

  /* Item List HTML */
  const itemsHTML = orderItems.length
    ? orderItems.map(item => {
        const qty = item.quantity || 1;
        const unit = Number(item.unitPrice || 0).toFixed(2);
        const total = Number(item.totalPrice || 0).toFixed(2);
        return `
          <li style="margin-bottom:6px;">
            <strong>${item.name}</strong> (x${qty}) — $${unit} each  
            <br/>
            <span style="color:#444;">Line Total: $${total}</span>
          </li>
        `;
      }).join("")
    : `<li>No items found.</li>`;

  return `
    <div style="font-family: Arial; padding: 20px; color: #333;">
      <div style="text-align:center;">
        <img src="cid:cafeLogo" width="140" style="margin-bottom:10px;" />
        <h2 style="color:#8B4513;">CafeTime</h2>
        <h3>Receipt Confirmation</h3>
        <p>Your payment was successful! Thank you for your order.</p>
      </div>

      <hr/>

      <p><strong>Amount Paid:</strong> $${amount}</p>
      <p><strong>Card:</strong> ${card.brand.toUpperCase()} ending in ${card.last4}</p>
      <p><strong>Confirmation ID:</strong> ${charge.id}</p>
      <p><strong>Order Date:</strong> ${orderDate}</p>

      <h3>Your Order</h3>
      <ul>${itemsHTML}</ul>

      <h3>Order Summary</h3>
      <p><strong>Subtotal:</strong> $${subtotal}</p>
      <p><strong>Discount:</strong> -$${discount}</p>
      <p><strong>Tax:</strong> $${tax}</p>
      <p><strong>Shipping:</strong> Free</p>
      <p><strong>Total Paid:</strong> $${amount}</p>

      <p style="margin-top:20px; font-size:12px; text-align:center;">
        If you have any questions, reply to this email.
      </p>
      <p style="text-align:center; font-size:12px;">CafeTime © 2025</p>
    </div>
  `;
}

/* ----------------------------------------------------------
   Main Email Sender
---------------------------------------------------------- */
exports.sendReceiptEmail = async (to, charge, orderItems = []) => {
  try {
    console.log("📤 Sending receipt email with PDF to:", to);

    const logoPath = path.join(__dirname, "images/cafeTimeWithBorder.png");
    const pdfBuffer = await generateReceiptPDF(charge, orderItems);

    const mailOptions = {
      from: `"CafeTime Receipts" <${process.env.EMAIL_USER}>`,
      to,
      subject: "Your CafeTime Order Receipt",
      html: buildEmailTemplate(charge, orderItems),
      attachments: [
        {
          filename: "CafeTime_Receipt.pdf",
          content: pdfBuffer,
          contentType: "application/pdf",
        },
        {
          filename: "cafeTimeWithBorder.png",
          path: logoPath,
          cid: "cafeLogo",
        },
      ],
    };

    await transporter.sendMail(mailOptions);
    console.log("✅ Email & PDF receipt sent successfully");
    return true;
  } catch (err) {
    console.error("❌ Email failed:", err);
    return false;
  }
};
