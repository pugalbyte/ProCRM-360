
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const Customer = require("./models/Customer");
const Lead = require("./models/Lead");
const Sale = require("./models/Sale");
const Activity = require("./models/Activity");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const activityRoutes = require("./routes/activityRoutes");
const emailRoutes = require("./routes/emailRoutes");

const authMiddleware = require("./middleware/authMiddleware");
const allowRoles = require("./middleware/roleMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

// AUTHENTICATION
app.use("/api/auth", authRoutes);

// USER MANAGEMENT
app.use("/api/users", userRoutes);

// HOME TEST ROUTE
app.get("/", (req, res) => {
  res.send("ProCRM 360 Backend is Running!");
});

// EMAIL TEST ROUTE
app.get("/test-email", (req, res) => {
  res.send("EMAIL ROUTE TEST WORKING");
});

// ACTIVITY LOGGER
const logActivity = async (req, action, module, description) => {
  try {
    await Activity.create({
      user: req.user.id,
      action,
      module,
      description,
    });
  } catch (error) {
    console.error("Activity Log Error:", error.message);
  }
};

// ACTIVITY LOGS
app.use(
  "/api/activities",
  authMiddleware,
  allowRoles("Admin", "Manager"),
  activityRoutes
);

// EMAIL LOGS
app.use("/api/emails", emailRoutes);

// CUSTOMER API
app.get(
  "/api/customers",
  authMiddleware,
  allowRoles("Admin", "Manager"),
  async (req, res) => {
    try {
      const customers = await Customer.find();
      res.json(customers);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

app.post(
  "/api/customers",
  authMiddleware,
  allowRoles("Admin", "Manager"),
  async (req, res) => {
    try {
      const customer = new Customer(req.body);
      const savedCustomer = await customer.save();

      await logActivity(req, "Created", "Customer", "A new customer was added");

      res.status(201).json(savedCustomer);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

app.put(
  "/api/customers/:id",
  authMiddleware,
  allowRoles("Admin", "Manager"),
  async (req, res) => {
    try {
      const customer = await Customer.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );

      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }

      await logActivity(req, "Updated", "Customer", "A customer was updated");

      res.json(customer);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

app.delete(
  "/api/customers/:id",
  authMiddleware,
  allowRoles("Admin"),
  async (req, res) => {
    try {
      const customer = await Customer.findByIdAndDelete(req.params.id);

      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }

      await logActivity(req, "Deleted", "Customer", "A customer was deleted");

      res.json({ message: "Customer deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// LEADS API
app.get(
  "/api/leads",
  authMiddleware,
  allowRoles("Admin", "Manager", "Employee"),
  async (req, res) => {
    try {
      const filter =
        req.user.role === "Employee"
          ? { assignedTo: req.user.id }
          : {};

      const leads = await Lead.find(filter);
      res.json(leads);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

app.post(
  "/api/leads",
  authMiddleware,
  allowRoles("Admin", "Manager", "Employee"),
  async (req, res) => {
    try {
      const leadData = { ...req.body };

      if (req.user.role === "Employee") {
        leadData.assignedTo = req.user.id;
      }

      const lead = new Lead(leadData);
      const savedLead = await lead.save();

      await logActivity(req, "Created", "Lead", "A new lead was added");

      res.status(201).json(savedLead);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

app.put(
  "/api/leads/:id",
  authMiddleware,
  allowRoles("Admin", "Manager", "Employee"),
  async (req, res) => {
    try {
      const filter =
        req.user.role === "Employee"
          ? { _id: req.params.id, assignedTo: req.user.id }
          : { _id: req.params.id };

      const updateData = { ...req.body };

      if (req.user.role === "Employee") {
        delete updateData.assignedTo;
      }

      const lead = await Lead.findOneAndUpdate(
        filter,
        updateData,
        { new: true, runValidators: true }
      );

      if (!lead) {
        return res.status(404).json({
          message: "Lead not found or you do not have permission",
        });
      }

      await logActivity(req, "Updated", "Lead", "A lead was updated");

      res.json(lead);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

app.delete(
  "/api/leads/:id",
  authMiddleware,
  allowRoles("Admin"),
  async (req, res) => {
    try {
      const lead = await Lead.findByIdAndDelete(req.params.id);

      if (!lead) {
        return res.status(404).json({ message: "Lead not found" });
      }

      await logActivity(req, "Deleted", "Lead", "A lead was deleted");

      res.json({ message: "Lead deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// SALES API
app.get(
  "/api/sales",
  authMiddleware,
  allowRoles("Admin", "Manager"),
  async (req, res) => {
    try {
      const sales = await Sale.find().sort({ createdAt: -1 });
      res.json(sales);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

app.post(
  "/api/sales",
  authMiddleware,
  allowRoles("Admin", "Manager"),
  async (req, res) => {
    try {
      const sale = new Sale(req.body);
      const savedSale = await sale.save();

      await logActivity(req, "Created", "Sale", "A new sale was added");

      res.status(201).json(savedSale);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

app.put(
  "/api/sales/:id",
  authMiddleware,
  allowRoles("Admin", "Manager"),
  async (req, res) => {
    try {
      const sale = await Sale.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );

      if (!sale) {
        return res.status(404).json({ message: "Sale not found" });
      }

      await logActivity(req, "Updated", "Sale", "A sale was updated");

      res.json(sale);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

app.delete(
  "/api/sales/:id",
  authMiddleware,
  allowRoles("Admin"),
  async (req, res) => {
    try {
      const sale = await Sale.findByIdAndDelete(req.params.id);

      if (!sale) {
        return res.status(404).json({ message: "Sale not found" });
      }

      await logActivity(req, "Deleted", "Sale", "A sale was deleted");

      res.json({ message: "Sale deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// DATABASE CONNECTION
const mongoURI = process.env.MONGO_URI;

if (!mongoURI || !/^mongodb(\+srv)?:\/\//.test(mongoURI.trim())) {
  console.error("ERROR: MONGO_URI is missing or invalid in backend/.env");
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error("ERROR: JWT_SECRET is missing in backend/.env");
  process.exit(1);
}

mongoose
  .connect(mongoURI.trim())
  .then(() => {
    console.log("MongoDB Connected Successfully!");

    app.listen(process.env.PORT || 5000, () => {
      console.log(
        `Server running on http://localhost:${process.env.PORT || 5000}`
      );
    });
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:", error.message);
  });
