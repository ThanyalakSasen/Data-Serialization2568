const { AttendanceModel } = require("../models/database");
const { ClassroomModel } = require("../models/database");


function buildDateTime(dateStr, timeStr) {
  // เพิ่ม +07:00 เพื่อระบุเขตเวลาไทย
  return new Date(`${dateStr}T${timeStr}:00+07:00`);
}

const getAllAttendance = async (req, res) => {
  try {
    const classId = Number(req.params.classId);
    if (Number.isNaN(classId)) {
      return res.status(400).send("classId ต้องเป็นตัวเลข");
    }

    const raw = await AttendanceModel
      .find({ class_id: classId, deleted_at: null })
      .lean();


    const checkinSettings = raw.map(doc => {
      const d = doc.date ? new Date(doc.date) : null;
      const s = doc.start_time ? new Date(doc.start_time) : null;
      const e = doc.end_time ? new Date(doc.end_time) : null;

      return {
        ...doc,
        _dateStr: d ? d.toLocaleDateString('th-TH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : "-",
        _startStr: s ? s.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bangkok' }) : "-",
        _endStr: e ? e.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bangkok' }) : "-"
      };
    });
    const classItem = await ClassroomModel.findOne({ class_id: classId }).lean();
    const class_name = classItem ? classItem.class_name : "ไม่พบชื่อชั้นเรียน";

    res.render("allAttendance", { checkinSettings, classItem: { class_id: classId }, class_name  });
  } catch (err) {
    console.error("Error fetching attendance:", err);
    res.status(500).send("Error fetching attendance");
  }
};

const createAttendance = async (req, res) => {
  try {
    const { class_id, date, start_time, end_time } = req.body;
    const start = buildDateTime(date, start_time);
    const end = buildDateTime(date, end_time);

    const data = {
      class_id: Number(class_id),
      date: new Date(date),
      start_time: start,
      end_time: end,
      is_post: false,
    };

    const attendance = new AttendanceModel(data);
    await attendance.save();

    res.redirect(`/attendance/${class_id}`);
  } catch (err) {
    console.error("Error creating attendance:", err);
    res.status(500).send("Error creating attendance");
  }
};


const updateAttendance = async (req, res) => {
  try {
    const { attendanceId, class_id, date, start_time, end_time } = req.body;
    const start = buildDateTime(date, start_time);
    const end = buildDateTime(date, end_time);

    await AttendanceModel.findByIdAndUpdate(attendanceId, {
      date: new Date(date),
      start_time: start,
      end_time: end,
    });

    res.redirect(`/attendance/${class_id}`);
  } catch (err) {
    console.error("Error updating attendance:", err);
    res.status(500).send("Error updating attendance");
  }
};

const deleteAttendance = async (req, res) => {
  try {
    const { attendanceId, class_id } = req.body;
    const doc = await AttendanceModel.findByIdAndUpdate(
      attendanceId,
      { deleted_at: new Date() },
      { new: true }
    );
    if (!doc) {
      console.warn("not found for delete:", attendanceId);
      return res.status(404).render("error", { message: "ไม่พบรายการ", error: { status: 404 } });
    }
    res.redirect(`/attendance/${class_id}`);
  } catch (err) {
    console.error("Error deleting attendance:", err);
    res.status(500).render("error", { message: "Error deleting attendance", error: err });
  }
};


const restoreAttendance = async (req, res) => {
  try {
    const { attendanceId, class_id } = req.body;

    await AttendanceModel.findByIdAndUpdate(attendanceId, {
      is_post: true,
    });

    res.redirect(`/attendance/${class_id}`);
  } catch (err) {
    console.error("Error restoring attendance:", err);
    res.status(500).send("Error restoring attendance");
  }
};


module.exports = {
  getAllAttendance,
  createAttendance,
  updateAttendance,
  deleteAttendance,
  restoreAttendance,
};
