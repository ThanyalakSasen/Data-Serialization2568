const express = require("express");
const router = express.Router();

const studentController = require("../controllers/studentController");


// หน้าแก้ไขและบันทึกการแก้ไขนักศึกษา (คงไว้)
router.get("/edit/:id", studentController.getEditStudent);
router.post("/edit/:id", studentController.editStudent);

// Route ใหม่สำหรับการจัดการ Many-to-Many Enrollment/Unenrollment (คงไว้)
router.post("/enroll", studentController.enrollStudent);
router.post("/unenroll", studentController.unenrollStudent);

module.exports = router;