// routes/qa1.js
const express = require('express');
const router = express.Router();
const mustCheckedIn = require('../middlewares/mustCheckedIn');
const { StudentModel } = require('../models/database');

// ✅ ห้องหลังเช็กชื่อ (ต้องผ่าน mustCheckedIn)
router.get('/gate/:attendanceId', mustCheckedIn, async (req, res) => {
  const { attendanceId } = req.params;
  const sess = req.session.checked?.[attendanceId];

  // ถ้าไม่มี session (กันพลาด)
  if (!sess) return res.status(403).render('error', { message: 'ต้องเช็กชื่อก่อนเข้า', error: { status: 403 } });

  const student = await StudentModel.findOne({ student_id: sess.student_id }).lean();
  const students = []; // ถ้าอยากโชว์รายชื่ออื่น ๆ ค่อยใส่

  res.render('qa1', {
    headerTitle: 'ห้องเรียน',
    student,
    students
  });
});

module.exports = router;
