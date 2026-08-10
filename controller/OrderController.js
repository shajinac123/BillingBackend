import Order from "../models/OrderModels.js";
import axios from "axios";

// Get All Orders

export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate({
        path: "items.productId",
        select: "name price image category",
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get Orders Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Order
export const getOrderById = async (req, res) => {
   try {
    const order = await Order.findOne({
      orderId: req.params.orderId,
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json(err);
  }
}
  ;

// Update Order
export const updateOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(order);
  } catch (err) {
    res.status(500).json(err);
  }
};

// Delete Order
export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {
        orderStatus: "Cancelled",
      },
      {
        new: true,
      }
    );

    res.json(order);
  } catch (err) {
    res.status(500).json(err);
  }
};

//create order


export const createOrder = async (req, res) => {
  try {
    const {
      amount,
      customerId,
      customerName,
      customerEmail,
      customerPhone,

      tableNumber,
      items = [],
      subtotal,
      gst,
      discount,
      grandTotal,
      paymentMethod,
      paymentStatus,
      orderStatus,
    } = req.body;

    // Generate Cashfree Order ID
    const orderId = "ORDER_" + Date.now();

    // Create Cashfree Order
    const response = await axios.post(
      `${process.env.CASHFREE_BASE_URL}/orders`,
      {
        order_id: orderId,
        order_amount: Number(amount),
        order_currency: "INR",

        customer_details: {
          customer_id: customerId || "CUST_" + Date.now(),
          customer_name: customerName || "Walk-in Customer",
          customer_email: customerEmail || "customer@example.com",
          customer_phone: customerPhone || "9999999999",
        },

        order_meta: {
          return_url:
            "http://resto.shajinac.online/payment-status?order_id={order_id}",
        },
      },
      {
        headers: {
          "Content-Type": "application/json",
          "x-api-version": "2025-01-01",
          "x-client-id": process.env.CASHFREE_APP_ID,
          "x-client-secret": process.env.CASHFREE_SECRET_KEY,
        },
      }
    );

    // Save Order in MongoDB
    const order = await Order.create({
      // Required field in schema
      orderId: orderId,

      // Optional order number
      orderNumber: orderId,

      customerId,

      tableNumber: tableNumber || "Takeaway",

      customerName: customerName || "Walk-in Customer",
      customerEmail,
      customerPhone,

      items: items.map((item) => ({
        productId: item.productId,
        name: item.name,
        qty: item.qty,
        price: item.price,
        total: item.total,
      })),

      subtotal: subtotal || 0,
      gst: gst || 0,
      discount: discount || 0,

      // Schema field
      totalAmount: grandTotal || amount,

      paymentMethod: paymentMethod || "Cashfree",
      paymentStatus: paymentStatus || "Pending",
      orderStatus: orderStatus || "Pending",
    });

    res.status(200).json({
      success: true,
      paymentSessionId: response.data.payment_session_id,
      cfOrderId: response.data.order_id,
      mongoOrderId: order._id,
      order,
    });
  } catch (error) {
    console.error(
      "Cashfree Error:",
      error.response?.data || error.message || error
    );

    res.status(500).json({
      success: false,
      message: error.response?.data?.message || error.message,
      error: error.response?.data || null,
    });
  }
};

//verify payment
export const verifyPayment = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Verify payment from Cashfree
    const response = await axios.get(
      `${process.env.CASHFREE_BASE_URL}/orders/${orderId}`,
      {
        headers: {
          "x-api-version": "2025-01-01",
          "x-client-id": process.env.CASHFREE_APP_ID,
          "x-client-secret": process.env.CASHFREE_SECRET_KEY,
        },
      }
    );

    // Get payment status from Cashfree
    const paymentStatus = response.data.order_status;

    // Update order in MongoDB
    await Order.findOneAndUpdate(
      { orderId },
      {
        paymentStatus,

        orderStatus:
          paymentStatus === "PAID"
            ? "Completed"
            : paymentStatus === "FAILED"
            ? "Cancelled"
            : "Pending",
      },
      { new: true }
    );

    res.status(200).json(response.data);
  } catch (error) {
    console.log(error.response?.data || error);

    res.status(500).json({
      success: false,
      message: error.response?.data || error.message,
    });
  }
};

export const webhook = async (req, res) => {
  console.log("Cashfree Webhook");

  console.log(req.body);

  // Save payment status in MongoDB here

  res.status(200).send("OK");
};


//sales dashboard
export const getSalesDashboard = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    // Today's Orders
    const todayOrders = await Order.find({
      createdAt: {
        $gte: today,
        $lt: tomorrow,
      },
    });

    const todaySales = todayOrders.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );

    const orders = todayOrders.length;

    const productsSold = todayOrders.reduce(
      (sum, order) =>
        sum + order.items.reduce((qty, item) => qty + item.qty, 0),
      0
    );

    const monthlyOrders = await Order.find({
      createdAt: {
        $gte: monthStart,
      },
    });

    const monthlyRevenue = monthlyOrders.reduce(
      (sum, order) => sum + order.totalAmount,
      0
    );

    // Last 7 days sales
    const salesChart = [];

    for (let i = 6; i >= 0; i--) {
      const start = new Date();
      start.setDate(start.getDate() - i);
      start.setHours(0, 0, 0, 0);

      const end = new Date(start);
      end.setHours(23, 59, 59, 999);

      const dayOrders = await Order.find({
        createdAt: {
          $gte: start,
          $lte: end,
        },
      });

      const total = dayOrders.reduce(
        (sum, order) => sum + order.totalAmount,
        0
      );

      salesChart.push({
        day: start.toLocaleDateString("en-IN", {
          weekday: "short",
        }),
        sales: total,
      });
    }

    const recentSales = await Order.find()
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      todaySales,
      orders,
      productsSold,
      monthlyRevenue,
      salesChart,
      recentSales,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

