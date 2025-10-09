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



