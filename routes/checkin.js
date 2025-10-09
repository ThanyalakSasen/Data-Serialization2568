const express = require('express');
const router = express.Router();
const { showCheckinForm, submitCheckinJson } = require('../controllers/attendanceController');

// ฟอร์มเช็กชื่อ
router.get('/:attendanceId', showCheckinForm);

// ส่งฟอร์มแบบปกติ → controller จะ redirect ไป /qa1/gate/:attendanceId
router.post('/:attendanceId', submitCheckinJson);

// ถ้าอยากรองรับ fetch/json
router.post('/:attendanceId/json', submitCheckinJson);

module.exports = router;