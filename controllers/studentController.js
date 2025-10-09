<<<<<<< Updated upstream
const { StudentModel, ClassroomModel } = require("../models/database");
const xlsx = require("xlsx");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ตั้งค่า multer สำหรับอัปโหลดไฟล์
const upload = multer({
  dest: "uploads/",
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== ".xlsx" && ext !== ".xls") {
      return cb(new Error("อนุญาตเฉพาะไฟล์ Excel เท่านั้น"));
    }
=======
// controllers/studentController.js
const { StudentModel, ClassroomModel } = require('../models/database');
const xlsx   = require('xlsx');
const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

/* ================= helpers ================= */
function baseFilterByClass(classId) {
  return {
    $and: [
      { $or: [{ class_id: Number(classId) }, { class_id: String(classId) }, { class_id: { $exists: false } }] },
      { $or: [{ deleted_at: null }, { deleted_at: { $exists: false } }] },
    ],
  };
}
function isValidNum(n) { return !(Number.isNaN(Number(n))); }

/* ================= multer: upload excel ================= */
const upload = multer({
  dest: 'uploads/',
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.xlsx' && ext !== '.xls') return cb(new Error('อนุญาตเฉพาะไฟล์ Excel เท่านั้น'));
>>>>>>> Stashed changes
    cb(null, true);
  },
});

<<<<<<< Updated upstream
/**
 * รายชื่อนักศึกษาทั้งหมดของคลาส (รองรับ ?sec= สำหรับกรอง section)
 * GET /classroom/allStudent/:classId?sec=2
 */
=======
/* ================= list students ================= */
/** GET /classroom/allStudent/:classId?sec=&search= */
>>>>>>> Stashed changes
async function allStudents(req, res) {
  try {
    const classId = Number(req.params.classId);
    if (Number.isNaN(classId)) {
<<<<<<< Updated upstream
      return res.status(400).render("error", {
        message: "classId ต้องเป็นตัวเลข",
        error: { status: 400 },
      });
    }

    // ตรวจสอบว่าคลาสมีอยู่จริง
    const classroom = await ClassroomModel.findOne({ class_id: classId }).lean();
    if (!classroom) {
      return res.status(404).render("error", {
        message: "ไม่พบคลาสนี้",
        error: { status: 404 },
      });
    }

    // สร้าง filter: { class_id: classId } จะค้นหานักศึกษาที่มี classId อยู่ใน array class_id
    const listFilter = { class_id: classId };
    
    // ถ้ามี sec ใน query → กรองตาม section ด้วย
    const sec = req.query.sec ? Number(req.query.sec) : null;
    if (sec) {
      listFilter.student_section = sec;
    }

    // เพิ่มการค้นหา
    const search = req.query.search ? req.query.search.trim() : "";
    if (search) {
      listFilter.$or = [
        { student_id: { $regex: search, $options: "i" } },
        { student_name: { $regex: search, $options: "i" } }
      ];
    }

    const studentsRaw = await StudentModel.find(listFilter)
      .sort({ student_section: 1, student_id: 1 })
      .lean();

    // map ชื่อ field ให้ตรงกับ EJS
    const students = studentsRaw.map((s) => ({
=======
      return res.status(400).render('error', { message: 'classId ต้องเป็นตัวเลข', error: { status: 400 } });
    }

    const sec    = req.query.sec ? Number(req.query.sec) : null;
    const search = (req.query.search || '').trim();

    const listFilter = baseFilterByClass(classId);
    if (sec) listFilter.$and.push({ student_section: sec });

    if (search) {
      const esc = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // ค้นได้ทั้งรหัสและชื่อ
      listFilter.$and.push({
        $or: [
          { student_id:   { $regex: new RegExp(esc, 'i') } },
          { student_name: { $regex: new RegExp(esc, 'i') } },
        ]
      });
    }

    const studentsRaw = await StudentModel.find(listFilter).sort({ student_section: 1, student_id: 1 }).lean();
    const students = studentsRaw.map(s => ({
>>>>>>> Stashed changes
      ...s,
      student_bonus_point: s.student_bonus_point ?? s.student_bonus_points ?? 0,
    }));

<<<<<<< Updated upstream
    // หา section ทั้งหมดเฉพาะของคลาสนี้
    const availableSecs = await StudentModel.distinct("student_section", {
      class_id: classId,
    });
    availableSecs.sort((a, b) => Number(a) - Number(b));

    res.render("allStudents", {
      students,
      classId,
      availableSecs,
      currentSec: sec,
      search: search,
      classroom: classroom
    });
  } catch (error) {
    console.error("Error fetching students:", error);
    res.status(500).render("error", {
      message: "Failed to retrieve students",
      error,
    });
  }
}

/**
 * หน้าแบบฟอร์มแก้ไข
 * GET /students/edit/:id?classId=...&sec=...
 */
async function getEditStudent(req, res) {
  try {
    const student = await StudentModel.findById(req.params.id).lean();
    if (!student) {
      return res.status(404).render("error", {
        message: "ไม่พบนักศึกษา",
        error: { status: 404 },
      });
    }

    const { classId, sec } = req.query;
    res.render("editStudent", { student, classId, sec });
  } catch (error) {
    console.error("Error loading student:", error);
    res.status(500).render("error", {
      message: "Failed to load student data",
      error,
    });
  }
}

/**
 * บันทึกการแก้ไข
 * POST /students/edit/:id
 */
=======
    const availableSecs = await StudentModel.distinct('student_section', baseFilterByClass(classId));
    availableSecs.sort((a, b) => Number(a) - Number(b));

    res.render('allStudents', { students, classId, availableSecs, currentSec: sec, search });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).render('error', { message: 'Failed to retrieve students', error });
  }
}

/** GET /classroom/allStudent/:classId/section/:section */
async function allStudentsBySection(req, res) {
  try {
    const classId = Number(req.params.classId);
    const section = Number(req.params.section);
    if (Number.isNaN(classId) || Number.isNaN(section)) {
      return res.status(400).render('error', { message: 'classId/section ต้องเป็นตัวเลข', error: { status: 400 } });
    }

    const filter = baseFilterByClass(classId);
    filter.$and.push({ student_section: section });

    const studentsRaw = await StudentModel.find(filter).sort({ student_id: 1 }).lean();
    const students = studentsRaw.map(s => ({
      ...s,
      student_bonus_point: s.student_bonus_point ?? s.student_bonus_points ?? 0,
    }));

    const availableSecs = await StudentModel.distinct('student_section', baseFilterByClass(classId));
    availableSecs.sort((a, b) => Number(a) - Number(b));

    res.render('allStudents', { students, classId, availableSecs, currentSec: section, search: '' });
  } catch (error) {
    console.error('Error fetching students by section:', error);
    res.status(500).render('error', { message: 'Failed to retrieve students by section', error });
  }
}

/* ================= edit / add ================= */
/** GET /students/edit/:id?classId=&sec= */
async function getEditStudent(req, res) {
  try {
    const student = await StudentModel.findById(req.params.id).lean();
    if (!student) return res.status(404).render('error', { message: 'ไม่พบนักศึกษา', error: { status: 404 } });

    const { classId, sec } = req.query;
    res.render('editStudent', { student, classId, sec });
  } catch (error) {
    console.error('Error loading student:', error);
    res.status(500).render('error', { message: 'Failed to load student data', error });
  }
}

/** POST /students/edit/:id */
>>>>>>> Stashed changes
async function editStudent(req, res) {
  try {
    const { id } = req.params;
    const {
<<<<<<< Updated upstream
      student_id,
      student_name,
      student_major,
      student_bonus_point,
      student_section,
      classId,
      sec,
      note,
=======
      student_id, student_name, student_major,
      student_bonus_point, student_section, classId, sec, note
>>>>>>> Stashed changes
    } = req.body;

    await StudentModel.findByIdAndUpdate(id, {
      student_id,
      student_name,
      student_major,
      student_bonus_points: Number(student_bonus_point) || 0,
      student_section: Number(student_section) || 1,
<<<<<<< Updated upstream
      note: note ?? "",
    });

    const toSec = Number(student_section) || Number(sec) || "";
    const qs = toSec ? `?sec=${toSec}` : "";
    return res.redirect(`/classroom/allStudent/${classId || ""}${qs}`);
  } catch (error) {
    console.error("Error updating student:", error);
    res.status(500).render("error", {
      message: "Failed to update student",
      error,
=======
      note: note ?? ''
    });

    const toSec = Number(student_section) || Number(sec) || '';
    const qs = toSec ? `?sec=${toSec}` : '';
    return res.redirect(`/classroom/allStudent/${classId || ''}${qs}`);
  } catch (error) {
    console.error('Error updating student:', error);
    res.status(500).render('error', { message: 'Failed to update student', error });
  }
}

/* ================= live search (JSON) ================= */
/** GET /students/liveSearch?q=&classId=&sec=  */
async function liveSearch(req, res) {
  try {
    const q = (req.query.q || '').trim();
    const classId = req.query.classId ? Number(req.query.classId) : null;
    const sec = req.query.sec ? Number(req.query.sec) : null;
    if (!q) return res.json([]);

    const esc = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const filter = {
      $and: [
        {
          $or: [
            { student_id:   { $regex: esc, $options: 'i' } },
            { student_name: { $regex: esc, $options: 'i' } },
          ]
        },
        { $or: [{ deleted_at: null }, { deleted_at: { $exists: false } }] }
      ]
    };
    if (!Number.isNaN(sec) && sec) filter.$and.push({ student_section: sec });
    if (!Number.isNaN(classId) && classId) {
      filter.$and.push({ $or: [{ class_id: Number(classId) }, { class_id: String(classId) }, { class_id: { $exists: false } }] });
    }

    const students = await StudentModel.find(filter, {
      student_id: 1, student_name: 1, student_major: 1,
      student_section: 1, student_bonus_point: 1,
      student_bonus_points: 1, note: 1,
    }).sort({ student_id: 1 }).limit(20).lean();

    const result = students.map(s => ({
      _id: s._id,
      student_id: s.student_id || '',
      student_name: s.student_name || '',
      student_major: s.student_major || '',
      student_section: s.student_section ?? '-',
      student_bonus_point: s.student_bonus_point ?? s.student_bonus_points ?? 0,
      note: s.note ?? '-',
    }));

    return res.json(result);
  } catch (err) {
    console.error('❌ liveSearch error:', err);
    return res.json([]);
  }
}

/* ================= delete (ถาวร/ซ่อน) ================= */
async function hardDeleteStudent(req, res) {
  try {
    const { id } = req.params;
    await StudentModel.findByIdAndDelete(id);

    const { classId, sec } = req.query;
    let back = '/classroom';
    if (classId) back = `/classroom/allStudent/${classId}${sec ? `?sec=${encodeURIComponent(sec)}` : ''}`;
    return res.redirect(back);
  } catch (e) {
    console.error('hardDeleteStudent error:', e);
    return res.status(500).send('ลบไม่สำเร็จ');
  }
}

async function softDeleteStudent(req, res) {
  try {
    const { id } = req.params;
    await StudentModel.findByIdAndUpdate(id, { deleted_at: new Date() });

    const { classId, sec } = req.query;
    let back = '/classroom';
    if (classId) back = `/classroom/allStudent/${classId}${sec ? `?sec=${encodeURIComponent(sec)}` : ''}`;
    return res.redirect(back);
  } catch (e) {
    console.error('softDeleteStudent error:', e);
    return res.status(500).send('ลบไม่สำเร็จ');
  }
}

/* ================= add student (form) ================= */
async function getAddStudent(req, res) {
  const classId = Number(req.query.classId || 0) || '';
  const sec = req.query.sec ? Number(req.query.sec) : '';
  return res.render('addStudent', { classId, sec, error: null, success: null });
}

/** POST /students/create */
async function createStudent(req, res) {
  try {
    const {
      student_id, student_name, student_major,
      student_section, student_bonus_point, note,
      classId, sec
    } = req.body;

    if (!student_id || !student_name || !student_major) {
      return res.status(400).render('addStudent', {
        classId, sec, success: null, error: 'กรอกข้อมูลให้ครบ (รหัส, ชื่อ, สาขา)'
      });
    }

    await StudentModel.create({
      student_id: String(student_id).trim(),
      student_name: String(student_name).trim(),
      student_major: String(student_major).trim(),
      student_section: Number(student_section) || (sec ? Number(sec) : 1),
      student_bonus_points: Number(student_bonus_point) || 0,
      class_id: classId ? [Number(classId)] : undefined, // many-to-many
      note: note ? String(note) : ''
    });

    const back = classId
      ? `/classroom/allStudent/${classId}${sec ? `?sec=${encodeURIComponent(sec)}` : ''}`
      : '/classroom';
    return res.redirect(back);
  } catch (e) {
    console.error('createStudent error:', e);
    return res.status(500).render('addStudent', {
      classId: req.body.classId || '',
      sec: req.body.sec || '',
      success: null,
      error: 'บันทึกไม่สำเร็จ'
>>>>>>> Stashed changes
    });
  }
}

<<<<<<< Updated upstream
/**
 * อัปโหลดไฟล์ Excel
 * POST /classroom/uploadExcelInformationStudents/:classId
 */
async function uploadExcel(req, res) {
  try {
    const classId = Number(req.params.classId);
    if (Number.isNaN(classId)) {
      return res.status(400).render("error", {
        message: "classId ต้องเป็นตัวเลข",
        error: { status: 400 },
      });
    }

    // ตรวจสอบว่าคลาสมีอยู่จริง
    const classroom = await ClassroomModel.findOne({ class_id: classId }).lean();
    if (!classroom) {
      return res.status(404).render("error", {
        message: "ไม่พบคลาสนี้",
        error: { status: 404 },
      });
    }

    if (!req.file) {
      return res.status(400).render("error", {
        message: "ไม่พบไฟล์ที่อัปโหลด",
        error: { status: 400 },
      });
    }

    const filePath = req.file.path;

    // อ่านไฟล์ Excel
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = xlsx.utils.sheet_to_json(sheet);

    if (!rows || rows.length === 0) {
      fs.unlinkSync(filePath);
      return res.status(400).render("error", {
        message: "ไฟล์ Excel ไม่มีข้อมูล",
        error: { status: 400 },
      });
    }

    // แปลงข้อมูลให้ตรงกับ Schema
    const students = rows.map((row) => ({
      student_id: String(row.student_id || row["รหัสนักศึกษา"] || "").trim(),
      student_name: String(row.student_name || row["ชื่อ-นามสกุล"] || "").trim(),
      student_major: String(row.student_major || row["สาขา"] || "").trim(),
      student_section: Number(row.student_section || row["Section"] || classroom.class_section || 1),
      student_bonus_points: Number(
        row.student_bonus_points || row["คะแนนพิเศษ"] || 0
      ),
      note: String(row.note || row["หมายเหตุ"] || "").trim(),
      // ⭐️ เปลี่ยนเป็น Array เพื่อรองรับ Many-to-Many
      class_id: [classId], 
    }));

    // กรองข้อมูลที่ไม่สมบูรณ์
    const validStudents = students.filter(
      (s) => s.student_id && s.student_name && s.student_major
    );

    if (validStudents.length === 0) {
      fs.unlinkSync(filePath);
      return res.status(400).render("error", {
        message:
          "ไม่พบข้อมูลนักศึกษาที่ถูกต้อง (ต้องมี รหัสนักศึกษา, ชื่อ-นามสกุล, สาขา)",
        error: { status: 400 },
      });
    }

    // ------------------------------------------------------------------
    // 🔥 ตรรกะใหม่: รองรับการ Enroll นักศึกษาที่อยู่ในคลาสอื่นเข้ามายังคลาสนี้
    // ------------------------------------------------------------------

    // 1. ค้นหานักศึกษาที่มีรหัสนักศึกษาในไฟล์ Excel ว่ามีอยู่แล้วใน DB หรือไม่ (ไม่สน class_id ในการค้นหาเริ่มต้น)
    const uploadedStudentIds = validStudents.map((s) => s.student_id);
    const existingStudentsInDB = await StudentModel.find(
      { student_id: { $in: uploadedStudentIds } },
      { student_id: 1, _id: 1, class_id: 1 }
    ).lean();

    const existingIdsMap = new Map(
      existingStudentsInDB.map((s) => [s.student_id, s])
    );

    const studentsToEnroll = []; // เก็บ _id ของนักศึกษาที่มีอยู่แล้วแต่ยังไม่ได้อยู่ในคลาสนี้
    const studentsToInsert = []; // เก็บ Object นักศึกษาใหม่เอี่ยม
    let skippedCount = 0; // เก็บจำนวนนักศึกษาที่ซ้ำในคลาสนี้อยู่แล้ว

    // แยกนักศึกษาที่จะ Enroll และ Insert/Skip
    for (const uploadedStudent of validStudents) {
      const existingStudent = existingIdsMap.get(uploadedStudent.student_id);

      if (existingStudent) {
        // นักศึกษาคนนี้มีอยู่ใน DB แล้ว
        
        // ตรวจสอบว่านักศึกษาอยู่ในคลาสนี้อยู่แล้วหรือไม่
        // ตรวจสอบว่า class_id array มี classId ปัจจุบันอยู่หรือไม่
        if (existingStudent.class_id.includes(classId)) { 
            // ซ้ำในคลาสนี้อยู่แล้ว -> ข้าม (Skip)
            skippedCount++;
        } else {
            // อยู่ใน DB แล้ว แต่ยังไม่ได้อยู่ในคลาสนี้ -> เตรียม Enroll
            studentsToEnroll.push(existingStudent._id);
        }
      } else {
        // นักศึกษาใหม่เอี่ยม -> เตรียม Insert
        studentsToInsert.push(uploadedStudent);
      }
    }
    
    let enrolledCount = 0;
    // ดำเนินการ Enroll (Update) นักศึกษาที่มีอยู่แล้ว
    if (studentsToEnroll.length > 0) {
      const result = await StudentModel.updateMany(
        { _id: { $in: studentsToEnroll } },
        // ใช้ $addToSet เพื่อเพิ่ม classId เข้าไปใน Array โดยไม่ซ้ำ
        { $addToSet: { class_id: classId } } 
      );
      enrolledCount = result.modifiedCount;
    }

    let newCount = 0;
    // ดำเนินการ Insert นักศึกษาใหม่เอี่ยม
    if (studentsToInsert.length > 0) {
      // studentToInsert มี class_id เป็น Array [classId] เรียบร้อยแล้ว
=======
/* ================= upload excel (insert / enroll / skip) ================= */
/** POST /students/upload/:classId  (ต้องมี field name="excelFile") */
async function uploadExcel(req, res) {
  try {
    const classId = Number(req.params.classId);
    if (!isValidNum(classId)) {
      return res.status(400).render('error', { message: 'classId ต้องเป็นตัวเลข', error: { status: 400 } });
    }

    const classroom = await ClassroomModel.findOne({ class_id: classId }).lean();
    if (!classroom) {
      return res.status(404).render('error', { message: 'ไม่พบคลาสนี้', error: { status: 404 } });
    }

    if (!req.file) {
      return res.status(400).render('error', { message: 'ไม่พบไฟล์ที่อัปโหลด', error: { status: 400 } });
    }

    const filePath = req.file.path;
    const workbook = xlsx.readFile(filePath);
    const sheet    = workbook.Sheets[workbook.SheetNames[0]];
    const rows     = xlsx.utils.sheet_to_json(sheet);

    if (!rows || rows.length === 0) {
      fs.unlinkSync(filePath);
      return res.status(400).render('error', { message: 'ไฟล์ Excel ไม่มีข้อมูล', error: { status: 400 } });
    }

    const parsed = rows.map(row => ({
      student_id:       String(row.student_id || row['รหัสนักศึกษา'] || '').trim(),
      student_name:     String(row.student_name || row['ชื่อ-นามสกุล'] || '').trim(),
      student_major:    String(row.student_major || row['สาขา'] || '').trim(),
      student_section:  Number(row.student_section || row['Section'] || classroom.class_section || 1),
      student_bonus_points: Number(row.student_bonus_points || row['คะแนนพิเศษ'] || 0),
      note:             String(row.note || row['หมายเหตุ'] || '').trim(),
    })).filter(s => s.student_id && s.student_name && s.student_major);

    if (parsed.length === 0) {
      fs.unlinkSync(filePath);
      return res.status(400).render('error', { message: 'ไม่พบข้อมูลนักศึกษาที่ถูกต้อง', error: { status: 400 } });
    }

    const uploadedIds = parsed.map(s => s.student_id);
    const existing = await StudentModel.find(
      { student_id: { $in: uploadedIds } },
      { _id:1, student_id:1, class_id:1 }
    ).lean();

    const existingMap = new Map(existing.map(s => [s.student_id, s]));

    const studentsToInsert = [];
    const studentsToEnroll = []; // _id list
    let skippedCount = 0;

    for (const s of parsed) {
      const found = existingMap.get(s.student_id);
      if (!found) {
        studentsToInsert.push({ ...s, class_id: [classId] });
      } else {
        const hasClass = Array.isArray(found.class_id)
          ? found.class_id.includes(classId)
          : found.class_id === classId;
        if (hasClass) skippedCount++;
        else studentsToEnroll.push(found._id);
      }
    }

    let enrolledCount = 0;
    if (studentsToEnroll.length > 0) {
      const result = await StudentModel.updateMany(
        { _id: { $in: studentsToEnroll } },
        { $addToSet: { class_id: classId } }
      );
      enrolledCount = result.modifiedCount || 0;
    }

    let newCount = 0;
    if (studentsToInsert.length > 0) {
>>>>>>> Stashed changes
      await StudentModel.insertMany(studentsToInsert, { ordered: false });
      newCount = studentsToInsert.length;
    }

    fs.unlinkSync(filePath);
<<<<<<< Updated upstream

    // สรุปผล
    console.log(
      `[Class ${classId}] เพิ่มใหม่ ${newCount} รายการ, Enroll ${enrolledCount} รายการ, ข้ามซ้ำ ${skippedCount} รายการ`
    );

    // redirect กลับหน้ารายชื่อ
    res.redirect(`/classroom/allStudent/${classId}`);
  } catch (error) {
    console.error("Error uploading Excel file:", error);

    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).render("error", {
      message: "เกิดข้อผิดพลาดในการอัปโหลดไฟล์ Excel",
      error,
    });
  }
}

// -----------------------------------------------------
// ฟังก์ชันใหม่สำหรับการจัดการ Many-to-Many
// -----------------------------------------------------
// ฟังก์ชัน Enroll/Unenroll ไม่ต้องแก้ เพราะถูกต้องแล้ว (ใช้ _id)

const enrollStudent = async (req, res) => {
  try {
    // ใช้ studentId แทน _id ของ MongoDB
    const { studentId, classId } = req.body; 
    
    // ใช้ $addToSet เพื่อเพิ่ม classId เข้าไปใน array class_id โดยไม่เกิดซ้ำ
    const updatedStudent = await StudentModel.findByIdAndUpdate(
      studentId, // ใช้ _id ของ MongoDB
      { $addToSet: { class_id: Number(classId) } }, // ⭐️ ต้องแน่ใจว่าเป็น Number
      { new: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ success: false, message: "ไม่พบนักศึกษา" });
    }

    res.json({ success: true, message: `เพิ่มนักศึกษาในคลาส ${classId} สำเร็จ` });
  } catch (err) {
    console.error("Error enrolling student:", err);
    res.status(500).json({ success: false, message: "Error enrolling student", error: err.message });
  }
};

const unenrollStudent = async (req, res) => {
  try {
    const { studentId, classId } = req.body;
    
    // ใช้ $pull เพื่อลบ classId ออกจาก array class_id
    const updatedStudent = await StudentModel.findByIdAndUpdate(
      studentId,
      { $pull: { class_id: Number(classId) } }, // ⭐️ ต้องแน่ใจว่าเป็น Number
      { new: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ success: false, message: "ไม่พบนักศึกษา" });
    }

    res.json({ success: true, message: `ถอดนักศึกษาออกจากคลาส ${classId} สำเร็จ` });
  } catch (err) {
    console.error("Error unenrolling student:", err);
    res.status(500).json({ success: false, message: "Error unenrolling student", error: err.message });
  }
};


module.exports = {
  allStudents,
  getEditStudent,
  editStudent,
  uploadExcel,
  uploadMiddleware: upload.single("excelFile"),
  enrollStudent, 
  unenrollStudent 
};
=======
    console.log(`[Class ${classId}] เพิ่มใหม่ ${newCount}, Enroll ${enrolledCount}, ข้ามซ้ำ ${skippedCount}`);

    res.redirect(`/classroom/allStudent/${classId}`);
  } catch (err) {
    console.error('uploadExcel error:', err);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).render('error', { message: 'เกิดข้อผิดพลาดในการอัปโหลดไฟล์ Excel', error: err });
  }
}

/* ================= enroll / unenroll (many-to-many) ================= */
/** POST /students/enroll  body: { studentId: "<_id>", classId: 9 } */
async function enrollStudent(req, res) {
  try {
    const { studentId, classId } = req.body;
    const updated = await StudentModel.findByIdAndUpdate(
      studentId,
      { $addToSet: { class_id: Number(classId) } },
      { new: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: 'ไม่พบนักศึกษา' });
    res.json({ success: true, message: `เพิ่มนักศึกษาในคลาส ${classId} สำเร็จ` });
  } catch (err) {
    console.error('enrollStudent error:', err);
    res.status(500).json({ success: false, message: 'Error enrolling student', error: err.message });
  }
}

/** POST /students/unenroll  body: { studentId: "<_id>", classId: 9 } */
async function unenrollStudent(req, res) {
  try {
    const { studentId, classId } = req.body;
    const updated = await StudentModel.findByIdAndUpdate(
      studentId,
      { $pull: { class_id: Number(classId) } },
      { new: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: 'ไม่พบนักศึกษา' });
    res.json({ success: true, message: `ถอดนักศึกษาออกจากคลาส ${classId} สำเร็จ` });
  } catch (err) {
    console.error('unenrollStudent error:', err);
    res.status(500).json({ success: false, message: 'Error unenrolling student', error: err.message });
  }
}

/* ================= exports ================= */
module.exports = {
  // lists
  allStudents,
  allStudentsBySection,

  // edit/add
  getEditStudent,
  editStudent,
  getAddStudent,
  createStudent,

  // upload
  uploadExcel,
  uploadMiddleware: upload.single('excelFile'),

  // search
  liveSearch,

  // delete
  softDeleteStudent,
  hardDeleteStudent,

  // many-to-many
  enrollStudent,
  unenrollStudent,
};
>>>>>>> Stashed changes
