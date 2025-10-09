<<<<<<< Updated upstream
// controllers/classroomController.js
const { ClassroomModel, TaModel } = require("../models/database");


// แสดงคลาสทั้งหมด
exports.getAllClassroom = async (req, res) => {
  try {
    const classrooms = await ClassroomModel.find({ isDeleted: false }).sort({ created_at: -1 }); // เรียงจากใหม่ไปเก่า
    res.render("allClassroom", { classrooms });
  } catch (err) {
    console.error("Error fetching classrooms:", err);
    res.status(500).render("error", { message: "Error fetching classrooms", error: err });
  }
};

// หน้าแก้ไขคลาส
exports.getEditClassroom = async (req, res) => {
  try {
    const { id } = req.params;
    const classroomItem = await ClassroomModel.findById(id);
    if (!classroomItem) return res.status(404).send("ไม่พบคลาสนี้");
    res.render("editClassroom", { classroomItem });
  } catch (err) {
    console.error("Error loading classroom:", err);
    res.status(500).send("Error loading classroom");
  }
};


// สร้างคลาสใหม่
exports.createClass = async (req, res) => {
  try {
    const { class_name } = req.body;
    await ClassroomModel.create({ class_name });
    res.redirect("/classroom");
  } catch (err) {
    console.error("Error creating classroom:", err);
    res.status(500).send("Error creating classroom");
  }
};

// ดูคลาสที่ถูกลบ
exports.getDeletedClassroom = async (req, res) => {
  try {
    const deleted = await ClassroomModel.find({ isDeleted: true });
    res.render("historyClassroom", { deleted });
  } catch (err) {
    console.error("Error fetching deleted classrooms:", err);
    res.status(500).send("Error fetching deleted classrooms");
  }
};

// อัปเดตคลาส
exports.updateClassroom = async (req, res) => {
  try {
    const { class_id, class_name, class_section } = req.body;
    await ClassroomModel.findByIdAndUpdate(class_id, { class_name, class_section });
    res.redirect("/classroom");
  } catch (err) {
    console.error("Error updating classroom:", err);
    res.status(500).send("Error updating classroom");
  }
};

exports.deleteClassroom = async (req, res) => {
  try {
    const { id } = req.params;
    // ลบแบบ soft delete
    await ClassroomModel.findByIdAndUpdate(id, { isDeleted: true, deleted_at: new Date() });
    return res.json({ success: true, message: 'deleted' });
  } catch (err) {
    console.error('Error deleting class:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// getDeletedClassroom
exports.getDeletedClassroom = async (req, res) => {
  try {
    const deletedClassrooms = await ClassroomModel.find({ isDeleted: true });
    res.render("historyClassroom", { deletedClassrooms });
  } catch (err) {
    console.error("Error fetching deleted classrooms:", err);
    res.status(500).send("Error fetching deleted classrooms");
  }
};

// controllers/classroomController.js
exports.restoreClassroom = async (req, res) => {
  try {
    await ClassroomModel.findByIdAndUpdate(req.params.id, {
      isDeleted: false,
      deleted_at: null
    });
    res.json({ ok: true, message: 'Restored successfully' });
  } catch (err) {
    console.error('Error restoring class:', err);
    res.status(500).json({ ok: false, error: 'Failed to restore class' }); 
  }
};



=======
// controllers/studentController.js
const { StudentModel, ClassroomModel } = require('../models/database');

// ---------- helpers ----------
function baseFilterByClass(classId) {
  return {
    $and: [
      { $or: [{ class_id: Number(classId) }, { class_id: String(classId) }, { class_id: { $exists: false } }] },
      { $or: [{ deleted_at: null }, { deleted_at: { $exists: false } }] },
    ],
  };
}

/** GET /classroom/allStudent/:classId?sec=&search= */
async function allStudents(req, res) {
  try {
    const classId = Number(req.params.classId);
    if (Number.isNaN(classId)) {
      return res.status(400).render('error', { message: 'classId ต้องเป็นตัวเลข', error: { status: 400 } });
    }

    const sec = req.query.sec ? Number(req.query.sec) : null;
    const search = (req.query.search || '').trim();

    const listFilter = baseFilterByClass(classId);
    if (sec) listFilter.$and.push({ student_section: sec });

    if (search) {
      const esc = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      listFilter.$and.push({ student_id: { $regex: new RegExp(esc, 'i') } });
    }

    const studentsRaw = await StudentModel.find(listFilter).sort({ student_id: 1 }).lean();
    const students = studentsRaw.map(s => ({
      ...s,
      student_bonus_point: s.student_bonus_point ?? s.student_bonus_points ?? 0,
    }));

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
async function editStudent(req, res) {
  try {
    const { id } = req.params;
    const {
      student_id, student_name, student_major,
      student_bonus_point, student_section, classId, sec, note
    } = req.body;

    await StudentModel.findByIdAndUpdate(id, {
      student_id,
      student_name,
      student_major,
      student_bonus_points: Number(student_bonus_point) || 0,
      student_section: Number(student_section) || 1,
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

/** GET /students/liveSearch?q=&classId=&sec=  (JSON) */
async function liveSearch(req, res) {
  try {
    const q = (req.query.q || '').trim();
    const classId = req.query.classId ? Number(req.query.classId) : null;
    const sec = req.query.sec ? Number(req.query.sec) : null;
    if (!q) return res.json([]);

    const esc = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const filter = {
      $and: [
        { student_id: { $regex: esc, $options: 'i' } },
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

// ---------- delete (ถาวร/ซ่อน) ----------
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


async function getAddStudent(req, res) {
  const classId = Number(req.query.classId || 0) || '';
  const sec = req.query.sec ? Number(req.query.sec) : '';
  return res.render('addStudent', { classId, sec, error: null, success: null });
}

// POST /students/create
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
      class_id: classId ? Number(classId) : undefined,
      note: note ? String(note) : ''
    });

    // กลับไปหน้ารายชื่อนักศึกษาในคลาสเดิม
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
    });
  }
}
// ---------- exports ----------
module.exports = {
  allStudents,
  allStudentsBySection,
  getEditStudent,
  editStudent,
  liveSearch,
  hardDeleteStudent,
  softDeleteStudent,
  getAddStudent,
  createStudent,
};
>>>>>>> Stashed changes
