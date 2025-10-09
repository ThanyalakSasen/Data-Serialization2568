<<<<<<< Updated upstream
const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const classroomController = require('../controllers/classroomController')


router.get('/', classroomController.getAllClassroom);

router.get('/classroom', classroomController.getAllClassroom);

router.get('/addClassroom', (req, res) => res.render('createClassroom')); 
router.get('/editClassroom/:id', classroomController.getEditClassroom);

router.get('/history', classroomController.getDeletedClassroom);
router.post('/createClassroom', classroomController.createClass);


router.post('/updateClassroom', classroomController.updateClassroom);
// ลบคลาส (soft delete) ใช้ POST
router.delete('/deleteClass/:id', classroomController.deleteClassroom); // ใช้ POST
router.post('/restoreClass/:id', classroomController.restoreClassroom);

// ดูรายชื่อนักศึกษาทั้งหมดในคลาส (ใช้ allStudents และรองรับ ?sec=)
router.get('/allStudent/:classId', studentController.allStudents);

// ✅ เพิ่ม POST Route สำหรับอัปโหลด Excel กลับเข้าไป
router.post(
  "/uploadExcelInformationStudents/:classId",
  studentController.uploadMiddleware,
  studentController.uploadExcel
);

=======
// routes/classrooms.js
const express = require('express');
const router = express.Router();
const { ClassroomModel } = require('../models/database');
const studentCtrl = require('../controllers/studentController');

// กันพัง: ถ้าเมธอดหาย ให้ตอบ 501 ไม่ให้แครช
const h = (fn) => (typeof fn === 'function' ? fn : (req, res) => res.status(501).send('Not implemented'));

/* ───────────── หน้า list ห้องเรียนทั้งหมด ───────────── */
// GET /classroom
router.get('/', async (req, res, next) => {
  try {
    const classrooms = await ClassroomModel.find({}).sort({ class_id: 1 }).lean();
    // 👇 ส่งชื่อ "classrooms" ให้ตรงกับ EJS
    res.render('allclassroom', { classrooms });
  } catch (e) {
    next(e);
  }
});

/* ───────────── รายชื่อนักศึกษาในคลาส ───────────── */
// เดิมบางหน้าจะเรียกผ่าน /classroom/... เลย map มาที่ controller ของ students
router.get('/allStudent/:classId',                 h(studentCtrl.allStudents));
router.get('/allStudent/:classId/section/:section', h(studentCtrl.allStudentsBySection));
>>>>>>> Stashed changes

module.exports = router;
