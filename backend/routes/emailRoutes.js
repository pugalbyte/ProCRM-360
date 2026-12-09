
const express = require("express");
const router = express.Router();

const EmailLog = require("../models/EmailLog");
const authMiddleware = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const transporter = require("../config/mailer");

// GET ALL EMAIL LOGS
router.get(
  "/",
  authMiddleware,
  allowRoles("Admin", "Manager"),
  async (req, res) => {
    try {
      const emails = await EmailLog.find()
        .populate("sentBy", "name email")
        .sort({ createdAt: -1 });

      res.status(200).json(emails);
    } catch (error) {
      console.error("Email logs fetch error:", error);
      res.status(500).json({
        message: "Failed to fetch email logs",
      });
    }
  }
);

// SEND EMAIL
router.post(
  "/",
  authMiddleware,
  allowRoles("Admin", "Manager"),
  async (req, res) => {
    const { recipient, subject, message } = req.body;

    if (!recipient || !subject || !message) {
      return res.status(400).json({
        message: "Recipient, subject and message are required",
      });
    }

    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: recipient,
        subject,
        text: message,
      });

      const email = await EmailLog.create({
        recipient,
        subject,
        message,
        status: "Sent",
        sentBy: req.user.id,
      });

      return res.status(201).json({
        message: "Email sent successfully!",
        email,
      });
    } catch (error) {
      console.error("SMTP EMAIL ERROR:", error);

      try {
        const email = await EmailLog.create({
          recipient,
          subject,
          message,
          status: "Failed",
          sentBy: req.user.id,
        });

        return res.status(502).json({
          message: "Email sending failed. Check Render Logs.",
          email,
        });
      } catch (logError) {
        console.error("EMAIL LOG SAVE ERROR:", logError);

        return res.status(500).json({
          message: "Email failed and log could not be saved.",
        });
      }
    }
  }
);

module.exports = router;
