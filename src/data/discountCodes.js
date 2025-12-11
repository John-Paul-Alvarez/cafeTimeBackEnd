const discountCodes = {
  WELCOME10: {
    code: "WELCOME10",
    type: "percent",   // "percent" or "fixed"
    value: 10,         // 10% off
    minCartTotal: 0,   // minimum subtotal required
    expiresAt: null,   
  },
  SAVE5: {
    code: "SAVE5",
    type: "fixed",
    value: 5,          // $5 off
    minCartTotal: 20,  
    expiresAt: "2025-12-31T23:59:59Z",
  },
};

module.exports = { discountCodes };
