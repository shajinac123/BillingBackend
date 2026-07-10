import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    // Cashfree Order ID
    orderId: {
      type: String,
      required: true,
      unique: true,
    },

    orderNumber: {
      type: String,
      default: "",
    },

    tableNumber: {
      type: String,
      default: "Takeaway",
    },

    customerId: {
      type: String,
    },

    customerName: {
      type: String,
      default: "Walk-in Customer",
    },

    customerEmail: {
      type: String,
    },

    customerPhone: {
      type: String,
    },

    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },

        name: {
          type: String,
          required: true,
        },

        qty: {
          type: Number,
          required: true,
        },

        price: {
          type: Number,
          required: true,
        },

        total: {
          type: Number,
          required: true,
        },
      },
    ],

    subtotal: {
      type: Number,
      default: 0,
    },

    gst: {
      type: Number,
      default: 0,
    },

    discount: {
      type: Number,
      default: 0,
    },

    totalAmount: {
      type: Number,
      default: 0,
    },

    paymentMethod: {
      type: String,
      enum: ["Cash", "Card", "Cashfree", "UPI"],
      default: "Cashfree",
    },

    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Failed", "Refunded"],
      default: "Pending",
    },

    orderStatus: {
      type: String,
      enum: [
        "Pending",
        "Preparing",
        "Ready",
        "Served",
        "Completed",
        "Cancelled",
      ],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Order", OrderSchema);