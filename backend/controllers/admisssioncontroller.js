
const Admission = require("../models/Admission");
const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");

// Admit patient
const admitPatient = async (req, res) => {
  try {
    const {
      patient,
      doctor,
      reason,
      department,
      roomNumber,
    } = req.body;

    if (!patient || !doctor || !reason || !department || !roomNumber) {
      return res.status(400).json({
        message: "Please fill in all required fields",
      });
    }

    const patientExists = await Patient.findById(patient);
    const doctorExists = await Doctor.findById(doctor);

    if (!patientExists) {
      return res.status(404).json({
        message: "Patient not found",
      });
    }

    if (!doctorExists) {
      return res.status(404).json({
        message: "Doctor not found",
      });
    }

    const existingAdmission = await Admission.findOne({
      patient,
      status: "Admitted",
    });

    if (existingAdmission) {
      return res.status(409).json({
        message: "Patient is already admitted",
      });
    }

    const admission = await Admission.create({
      patient,
      doctor,
      reason,
      department,
      roomNumber,
    });

    res.status(201).json({
      message: "Patient admitted successfully",
      admission,
    });
  } catch (error) {
    res.status(500).json({
      message: "Admission failed",
      error: error.message,
    });
  }
};

// Get all admissions
const getAllAdmissions = async (req, res) => {
  try {
    const admissions = await Admission.find()
      .populate("patient")
      .populate("doctor");

    res.status(200).json({
      count: admissions.length,
      admissions,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch admissions",
      error: error.message,
    });
  }
};

// Discharge patient
const dischargePatient = async (req, res) => {
  try {
    const { dischargeSummary } = req.body;

    const admission = await Admission.findById(req.params.id);

    if (!admission) {
      return res.status(404).json({
        message: "Admission not found",
      });
    }

    if (admission.status === "Discharged") {
      return res.status(400).json({
        message: "Patient is already discharged",
      });
    }

    admission.status = "Discharged";
    admission.dischargeDate = new Date();
    admission.dischargeSummary = dischargeSummary || "";

    await admission.save();

    res.status(200).json({
      message: "Patient discharged successfully",
      admission,
    });
  } catch (error) {
    res.status(500).json({
      message: "Discharge failed",
      error: error.message,
    });
  }
};

module.exports = {
  admitPatient,
  getAllAdmissions,
  dischargePatient,
};
