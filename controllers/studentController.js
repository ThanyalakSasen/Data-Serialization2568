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
    cb(null, true);
  },
});

/**
 * รายชื่อนักศึกษาทั้งหมดของคลาส (รองรับ ?sec= สำหรับกรอง section)
 * GET /classroom/allStudent/:classId?sec=2
 */
async function allStudents(req, res) {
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
      ...s,
      student_bonus_point: s.student_bonus_point ?? s.student_bonus_points ?? 0,
    }));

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
async function editStudent(req, res) {
  try {
    const { id } = req.params;
    const {
      student_id,
      student_name,
      student_major,
      student_bonus_point,
      student_section,
      classId,
      sec,
      note,
    } = req.body;

    await StudentModel.findByIdAndUpdate(id, {
      student_id,
      student_name,
      student_major,
      student_bonus_points: Number(student_bonus_point) || 0,
      student_section: Number(student_section) || 1,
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
    });
  }
}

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
      await StudentModel.insertMany(studentsToInsert, { ordered: false });
      newCount = studentsToInsert.length;
    }

    fs.unlinkSync(filePath);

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