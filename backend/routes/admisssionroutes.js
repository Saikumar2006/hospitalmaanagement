
const express = require("express");
const router = express.Router();

const {
  admitPatient,
  getAllAdmissions,
  dischargePatient,
} = require("../controllers/admisssioncontroller");

router.post("/admit", admitPatient);
router.get("/", getAllAdmissions);
router.put("/discharge/:id", dischargePatient);

module.exports = router;
