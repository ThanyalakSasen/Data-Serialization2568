const express = require('express');
const router = express.Router();
const taController = require('../controllers/taController');

router.get('/allTAs/:class_id', taController.getAllTAs);
router.post('/createTA/:class_id', taController.create);

// แก้ไข TA (GET)
router.get('/editTA/:ta_id', taController.getEditTA);

// อัปเดต TA (POST)
router.post('/editTA/:ta_id', taController.updateTA);

// ลบ TA แบบ Soft Delete
router.get('/removeTA/:ta_id', taController.softDeleteTA);

// หน้า TA ที่ถูกลบ
router.get('/allTAs/:class_id/deleted', taController.getDeletedTAs);

// กู้คืน TA
router.get('/restoreTA', taController.restoreTA);




module.exports = router;
