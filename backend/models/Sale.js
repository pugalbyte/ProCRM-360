
const mongoose = require("mongoose");

const saleSchema = new mongoose.Schema(
  {
    customer: {
      type: String,
      required: true,
    },
    product: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Completed", "Cancelled"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Sale", saleSchema);
