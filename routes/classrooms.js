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


module.exports = router;
