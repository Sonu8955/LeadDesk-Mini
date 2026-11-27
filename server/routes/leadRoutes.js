

const express = require("express");
const Lead = require("../models/Lead");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ==================================
// PUBLIC ROUTE: Create New Lead
// ==================================
router.post("/", async (req, res) => {
  try {
    const { name, email, budget, message } = req.body;

    if (!name || !email || !budget || !message) {
      return res.status(400).json({
        message: "Please fill all required fields.",
      });
    }

    const lead = new Lead({
      name,
      email,
      budget,
      message,
      status: "New",
    });

    await lead.save();

    return res.status(201).json({
      message: "Lead Added Successfully",
      lead,
    });

  } catch (error) {
    console.error("Create Lead Error:", error.message);

    return res.status(500).json({
      message: "Unable to create lead.",
    });
  }
});

// ==================================
// PROTECTED ROUTE: Get All Leads
// ==================================
router.get("/", authMiddleware, async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });

    return res.status(200).json(leads);

  } catch (error) {
    console.error("Fetch Leads Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch leads.",
    });
  }
});

// ==================================
// PROTECTED ROUTE: Update Lead Status
// ==================================

router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ["New", "Contacted", "Closed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid lead status.",
      });
    }

    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({
        message: "Lead not found.",
      });
    }

    const oldStatus = lead.status;

    if (oldStatus === status) {
      return res.status(200).json({
        message: "Lead status is already up to date.",
        lead,
      });
    }

    lead.status = status;

    lead.activities.push({
      action: "Status Updated",
      description: `Status changed from ${oldStatus} to ${status}`,
      createdAt: new Date(),
    });

    await lead.save();

    return res.status(200).json({
      message: "Lead status updated successfully.",
      lead,
    });

  } catch (error) {
    console.error("Update Lead Error:", error.message);

    return res.status(500).json({
      message: "Unable to update lead.",
    });
  }
});


// ==================================
// PROTECTED ROUTE: Delete Lead
// ==================================
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const deletedLead = await Lead.findByIdAndDelete(req.params.id);

    if (!deletedLead) {
      return res.status(404).json({
        message: "Lead not found.",
      });
    }

    return res.status(200).json({
      message: "Lead Deleted Successfully",
    });

  } catch (error) {
    console.error("Delete Lead Error:", error.message);

    return res.status(500).json({
      message: "Unable to delete lead.",
    });
  }
});

module.exports = router;