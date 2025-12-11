const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const DeliveryAddressSchema = new mongoose.Schema({
  displayAddress: String,
  extraNotes: String,
  lat: Number,
  lng: Number,
  updatedAt: Date,
}, { _id: false });

const PaymentCardSchema = new mongoose.Schema({
  brand: String,
  last4: String,
  expMonth: Number,
  expYear: Number,
  updatedAt: Date,
}, { _id: false });

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  deliveryAddress: { type: DeliveryAddressSchema, default: null },
  paymentCard: { type: PaymentCardSchema, default: null },   // ← new
}, { timestamps: true });


// Hash password before saving the user
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10); // Generate salt
    this.password = await bcrypt.hash(this.password, salt); // Hash password
    next();
  } catch (err) {
    next(err);
  }
});

// Method to compare passwords during login
UserSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", UserSchema);
