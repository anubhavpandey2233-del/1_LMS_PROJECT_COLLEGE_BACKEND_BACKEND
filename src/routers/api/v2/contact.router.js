
const express = require("express");
const router = express.Router();

const auth = require("../../../middleware/auth");

const {
    submitContact,
    getAllContacts,
    replyToContact,
    updateContactStatus
} = require("../../../controller/contact.controller");

// Public: anyone can submit a query
router.post("/submit", submitContact);

// Admin only: view all queries
router.get("/all", auth(["admin", "Admin"]), getAllContacts);

// Admin only: reply to student query
router.patch("/:id/reply", auth(["admin", "Admin"]), replyToContact);

// Admin only: update query status
router.patch("/:id/status", auth(["admin", "Admin"]), updateContactStatus);

module.exports = router;
