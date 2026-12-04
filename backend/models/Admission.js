
const mongoose = require("mongoose");

const admissionSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },

    reason: {
      type: String,
      required: true,
    },

    department: {
      type: String,
      required: true,
    },

    roomNumber: {
      type: String,
      required: true,
    },

    admissionDate: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: ["Admitted", "Discharged"],
      default: "Admitted",
    },

    dischargeDate: {
      type: Date,
      default: null,
    },

    dischargeSummary: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const Admission = mongoose.model("Admission", admissionSchema);

module.exports = Admission;
