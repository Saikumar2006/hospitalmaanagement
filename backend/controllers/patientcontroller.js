
const Patient = require("../models/Patient");

// Register patient
const registerPatient = async (req, res) => {
  try {
    const { name, age, gender, phone, address, bloodGroup } = req.body;

    if (!name || age === undefined || !gender || !phone) {
      return res.status(400).json({
        message: "Please fill in all required fields",
      });
    }

    const patient = await Patient.create({
      name,
      age,
      gender,
      phone,
      address,
      bloodGroup,
    });

    res.status(201).json({
      message: "Patient registered successfully",
      patient,
    });
  } catch (error) {
    res.status(500).json({
      message: "Patient registration failed",
      error: error.message,
    });
  }
};

// Get all patients
const getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find();

    res.status(200).json({
      count: patients.length,
      patients,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch patients",
      error: error.message,
    });
  }
};

// Get single patient
const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({
        message: "Patient not found",
      });
    }

    res.status(200).json({ patient });
  } catch (error) {
    res.status(400).json({
      message: "Invalid patient ID",
    });
  }
};

// Update patient
const updatePatient = async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!patient) {
      return res.status(404).json({
        message: "Patient not found",
      });
    }

    res.status(200).json({
      message: "Patient updated successfully",
      patient,
    });
  } catch (error) {
    res.status(400).json({
      message: "Patient update failed",
      error: error.message,
    });
  }
};

// Delete patient
const deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);

    if (!patient) {
      return res.status(404).json({
        message: "Patient not found",
      });
    }

    res.status(200).json({
      message: "Patient deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      message: "Patient deletion failed",
      error: error.message,
    });
  }
};

module.exports = {
  registerPatient,
  getAllPatients,
  getPatientById,
  updatePatient,
  deletePatient,
};