<<<<<<< Updated upstream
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
=======
// routes/students.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/studentController');

// ดูว่า export อะไรออกมาบ้าง (ช่วยดีบัก)
console.log('[students routes] exported keys:', Object.keys(ctrl || {}));

/* ───────────── รายชื่อนักศึกษาตามคลาส ───────────── */
// เส้นทางหลัก
//   GET /students/class/:classId?sec=&search=
router.get('/class/:classId', ctrl.allStudents);
//   GET /students/class/:classId/section/:section
router.get('/class/:classId/section/:section', ctrl.allStudentsBySection);

// alias เดิมที่บางหน้าคงเรียกอยู่ (กัน 404)
//   GET /students/allStudent/:classId
router.get('/allStudent/:classId', ctrl.allStudents);
//   GET /students/allStudent/:classId/section/:section
router.get('/allStudent/:classId/section/:section', ctrl.allStudentsBySection);

/* ───────────── เพิ่ม/แก้ไข ───────────── */
//   GET  /students/edit/:id?classId=&sec=
router.get('/edit/:id',  ctrl.getEditStudent);
//   POST /students/edit/:id
router.post('/edit/:id', ctrl.editStudent);

//   GET  /students/add?classId=&sec=
router.get('/add', ctrl.getAddStudent);
// alias: /students/new
router.get('/new', ctrl.getAddStudent);

//   POST /students/create
router.post('/create', ctrl.createStudent);

/* ───────────── Upload Excel ───────────── */
//   POST /students/upload/:classId     (ฟอร์มต้องมี field name="excelFile")
router.post('/upload/:classId', ctrl.uploadMiddleware, ctrl.uploadExcel);

// ถ้าคุณยังมีฟอร์มเก่าเรียก /classroom/uploadExcelInformationStudents/:classId
// ให้ย้ายฟอร์มนั้นมาใช้ /students/upload/:classId แทนจะง่ายสุด
// (ถ้าจำเป็นต้องรองรับ path เก่าแบบเดิมจริง ๆ ให้ไปเพิ่ม route ฝั่ง classroomRouter)

/* ───────────── Live search (JSON) ───────────── */
//   GET /students/liveSearch?classId=&q=
router.get('/liveSearch', ctrl.liveSearch);

/* ───────────── Enroll / Unenroll ───────────── */
//   POST /students/enroll   body: { studentId: "<_id>", classId: 9 }
router.post('/enroll', ctrl.enrollStudent);
//   POST /students/unenroll body: { studentId: "<_id>", classId: 9 }
router.post('/unenroll', ctrl.unenrollStudent);

/* ───────────── ลบ ───────────── */
//   POST /students/:id/soft-delete
router.post('/:id/soft-delete', ctrl.softDeleteStudent);
//   POST /students/:id/delete
router.post('/:id/delete', ctrl.hardDeleteStudent);

module.exports = router;
>>>>>>> Stashed changes
