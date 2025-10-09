<<<<<<< Updated upstream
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

=======
const express = require('express');
const router = express.Router();
const c = require('../controllers/attendanceController');

// list & CRUD
router.get('/:classId', c.getAllAttendance);
router.post('/createAttendance', c.createAttendance);
router.post('/updateAttendance', c.updateAttendance);
router.post('/reset', c.resetAttendance);
router.post('/delete', c.deleteAttendance);
router.post('/hard-delete', c.hardDeleteAttendance);

// post/qr/checkin
router.get('/post/:attendanceId', c.showPostPage);
router.get('/post/:attendanceId/json', c.postInfoJson);

// หน้าแบบฟอร์มเช็กชื่อ + รับโพสต์ฟอร์ม
router.get('/checkin/:attendanceId', c.showCheckinForm);
router.post('/checkin/:attendanceId', c.submitCheckinForm);      // ฟอร์มธรรมดา
router.post('/checkin/:attendanceId/json', c.submitCheckinJson); // เรียกผ่าน fetch/XHR
>>>>>>> Stashed changes

module.exports = router;
