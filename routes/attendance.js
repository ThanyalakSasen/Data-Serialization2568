const express = require("express");
const router = express.Router();
const taController = require("../controllers/taController");

const {
  getAllAttendance,
  createAttendance,
  updateAttendance,
  deleteAttendance,
  restoreAttendance,
} = require("../controllers/attendanceController");

router.get("/:classId", getAllAttendance);
router.post("/createAttendance", createAttendance);
router.post("/updateAttendance", updateAttendance);
router.post("/delete", deleteAttendance);
router.post("/restore", restoreAttendance);


module.exports = router;
