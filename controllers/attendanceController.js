<<<<<<< Updated upstream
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

=======
// controllers/attendanceController.js
const QRCode = require('qrcode');
const mongoose = require('mongoose');
const { AttendanceModel, StudentModel, CheckinModel } = require('../models/database');

/* ---------- helpers ---------- */
function buildDateTime(dateStr, timeStr) {
  return new Date(`${dateStr}T${timeStr}:00+07:00`); // โซนไทย
}
function fmtDateTH(d) {
  return new Date(d).toLocaleDateString('th-TH', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}
function fmtTimeTH(d) {
  return new Date(d).toLocaleTimeString('th-TH', {
    hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Bangkok'
  });
}
function wantsJson(req) {
  return (
    req.xhr ||
    req.headers['x-requested-with'] === 'fetch' ||
    (req.headers.accept || '').includes('application/json')
  );
}

// แปลงเลขไทย -> อารบิก + ตัดช่องว่าง/เว้นวรรค
const THAI_DIGITS = '๐๑๒๓๔๕๖๗๘๙';
function thaiToArabic(str = '') {
  return String(str).replace(/[๐-๙]/g, d => String(THAI_DIGITS.indexOf(d)));
}
function canonId(raw = '') {
  const s = thaiToArabic(String(raw)).trim();
  const keepHyphen = s.replace(/\s+/g, '');
  const noHyphen   = keepHyphen.replace(/-/g, '');
  return { keepHyphen, noHyphen };
}
function escapeRegex(s=''){ return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); }

/* ---------- pages: list / crud ---------- */
async function getAllAttendance(req, res) {
  try {
    const classId = Number(req.params.classId);
    if (Number.isNaN(classId)) return res.status(400).send('classId ต้องเป็นตัวเลข');

    const raw = await AttendanceModel.find({
      class_id: classId,
      $or: [{ deleted_at: null }, { deleted_at: { $exists: false } }]
    }).lean();
>>>>>>> Stashed changes

    const checkinSettings = raw.map(doc => {
      const d = doc.date ? new Date(doc.date) : null;
      const s = doc.start_time ? new Date(doc.start_time) : null;
      const e = doc.end_time ? new Date(doc.end_time) : null;
<<<<<<< Updated upstream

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
=======
      return {
        ...doc,
        _dateStr: d ? fmtDateTH(d) : '-',
        _startStr: s ? fmtTimeTH(s) : '-',
        _endStr: e ? fmtTimeTH(e) : '-',
      };
    });

    res.render('allAttendance', {
      checkinSettings,
      classItem: { class_id: classId },
      class_name: typeof req.query.class_name === 'string' ? req.query.class_name : ''
    });
  } catch (err) {
    console.error('getAllAttendance error:', err);
    res.status(500).send('Error fetching attendance');
  }
}

async function createAttendance(req, res) {
  try {
    const { class_id, date, start_time, end_time } = req.body;
    const start = buildDateTime(date, start_time);
    const end   = buildDateTime(date, end_time);

    await AttendanceModel.create({
>>>>>>> Stashed changes
      class_id: Number(class_id),
      date: new Date(date),
      start_time: start,
      end_time: end,
      is_post: false,
<<<<<<< Updated upstream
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
=======
    });
    res.redirect(`/attendance/${class_id}`);
  } catch (err) {
    console.error('createAttendance error:', err);
    res.status(500).send('Error creating attendance');
  }
}

async function updateAttendance(req, res) {
  try {
    const { attendanceId, class_id, date, start_time, end_time } = req.body;
    const start = buildDateTime(date, start_time);
    const end   = buildDateTime(date, end_time);
>>>>>>> Stashed changes

    await AttendanceModel.findByIdAndUpdate(attendanceId, {
      date: new Date(date),
      start_time: start,
      end_time: end,
    });

    res.redirect(`/attendance/${class_id}`);
  } catch (err) {
<<<<<<< Updated upstream
    console.error("Error updating attendance:", err);
    res.status(500).send("Error updating attendance");
  }
};

const deleteAttendance = async (req, res) => {
=======
    console.error('updateAttendance error:', err);
    res.status(500).send('Error updating attendance');
  }
}

/** SOFT DELETE (ซ่อนรอบ): ตั้ง deleted_at — ไม่แตะ Checkin */
async function deleteAttendance(req, res) {
>>>>>>> Stashed changes
  try {
    const { attendanceId, class_id } = req.body;
    const doc = await AttendanceModel.findByIdAndUpdate(
      attendanceId,
      { deleted_at: new Date() },
      { new: true }
    );
    if (!doc) {
<<<<<<< Updated upstream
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
=======
      return res.status(404).render('error', { message: 'ไม่พบรายการ', error: { status: 404 } });
    }
    res.redirect(`/attendance/${class_id}?type=success&msg=${encodeURIComponent('ลบ(ซ่อน)แล้ว')}`);
  } catch (err) {
    console.error('deleteAttendance error:', err);
    res.status(500).render('error', { message: 'Error deleting attendance', error: err });
  }
}

async function restoreAttendance(req, res) {
  try {
    const { attendanceId, class_id } = req.body;
    await AttendanceModel.findByIdAndUpdate(attendanceId, { is_post: true });
    res.redirect(`/attendance/${class_id}?type=success&msg=${encodeURIComponent('โพสต์แล้ว')}`);
  } catch (err) {
    console.error('restoreAttendance error:', err);
    res.status(500).send('Error restoring attendance');
  }
}

/** 🔁 รีเซ็ตเช็กชื่อทั้งหมดของรอบ (ไม่ลบรอบ) */
async function resetAttendance(req, res) {
  try {
    const { attendanceId, class_id } = req.body;

    const atd = await AttendanceModel.findById(attendanceId).lean();
    if (!atd || atd.deleted_at) {
      return res.status(404).render('error', { message: 'ไม่พบรอบเช็กชื่อ', error: { status: 404 } });
    }

    const oid = new mongoose.Types.ObjectId(attendanceId);

    const delRes = await CheckinModel.deleteMany({ attendance_id: oid });
    await StudentModel.updateMany(
      { 'attendance.attendance_id': oid },
      { $pull: { attendance: { attendance_id: oid } } }
    );
    await AttendanceModel.findByIdAndUpdate(attendanceId, { is_post: false });

    const msg = encodeURIComponent(`รีเซ็ตเช็กชื่อแล้ว (ลบ ${delRes.deletedCount} รายการ)`);
    return res.redirect(`/attendance/${class_id}?type=success&msg=${msg}`);
  } catch (err) {
    console.error('resetAttendance error:', err);
    return res.status(500).render('error', { message: 'เกิดข้อผิดพลาดในการรีเซ็ตเช็กชื่อ', error: err });
  }
}

/** 🗑️ ลบรอบถาวร + ลบเช็กชื่อทั้งหมดของรอบ */
async function hardDeleteAttendance(req, res) {
  try {
    const { attendanceId, class_id } = req.body;

    const atd = await AttendanceModel.findById(attendanceId).lean();
    if (!atd) {
      return res.status(404).render('error', { message: 'ไม่พบรอบเช็กชื่อ', error: { status: 404 } });
    }

    const oid = new mongoose.Types.ObjectId(attendanceId);

    const delRes = await CheckinModel.deleteMany({ attendance_id: oid });
    await StudentModel.updateMany(
      { 'attendance.attendance_id': oid },
      { $pull: { attendance: { attendance_id: oid } } }
    );
    await AttendanceModel.findByIdAndDelete(attendanceId);

    const msg = encodeURIComponent(`ลบถาวรแล้ว และลบเช็กชื่อทั้งหมด ${delRes.deletedCount} รายการ`);
    return res.redirect(`/attendance/${class_id}?type=success&msg=${msg}`);
  } catch (err) {
    console.error('hardDeleteAttendance error:', err);
    return res.status(500).render('error', { message: 'เกิดข้อผิดพลาดในการลบรอบถาวร', error: err });
  }
}

/* ---------- pages: post / qr / checkin ---------- */
/** แสดงหน้าโพสต์ (checkinPost.ejs) + QR */
async function showPostPage(req, res) {
  try {
    const { attendanceId } = req.params;
    const doc = await AttendanceModel.findById(attendanceId).lean();
    if (!doc || doc.deleted_at) {
      return res.status(404).render('error', { message: 'ไม่พบรอบเช็กชื่อ', error: { status: 404 } });
    }

    if (!doc.is_post) await AttendanceModel.findByIdAndUpdate(attendanceId, { is_post: true });

    const checkinUrl = `${req.protocol}://${req.get('host')}/checkin/${doc._id}`;
    const qrDataUrl  = await QRCode.toDataURL(checkinUrl);

    res.render('checkinPost', {
      attendance: {
        _id: String(doc._id),
        class_id: doc.class_id,
        date_str: fmtDateTH(doc.date),
        start_str: fmtTimeTH(doc.start_time),
        end_str: fmtTimeTH(doc.end_time),
        start_time: doc.start_time,
        end_time: doc.end_time,
        is_post: true
      },
      qrDataUrl,
      checkinUrl,
      msg: null,
      type: 'info'
    });
  } catch (e) {
    console.error('showPostPage error:', e);
    res.status(500).render('error', { message: 'เกิดข้อผิดพลาด', error: e });
  }
}

/** JSON สำหรับ popup: สถานะรอบ + ลิงก์/QR */
async function postInfoJson(req, res) {
  try {
    const { attendanceId } = req.params;
    const doc = await AttendanceModel.findById(attendanceId).lean();
    if (!doc || doc.deleted_at) return res.json({ ok:false, message:'ไม่พบรอบเช็กชื่อ' });

    const checkinUrl = `${req.protocol}://${req.get('host')}/checkin/${doc._id}`;
    const qrDataUrl  = await QRCode.toDataURL(checkinUrl);

    return res.json({
      ok:true,
      attendance: {
        _id: String(doc._id),
        class_id: doc.class_id,
        date_str: fmtDateTH(doc.date),
        start_str: fmtTimeTH(doc.start_time),
        end_str: fmtTimeTH(doc.end_time),
        is_post: !!doc.is_post
      },
      checkinUrl,
      qrDataUrl
    });
  } catch (e) {
    console.error('postInfoJson error:', e);
    return res.json({ ok:false, message:'error' });
  }
}

/** แบบฟอร์มเช็กชื่อ (GET /checkin/:attendanceId) */
async function showCheckinForm(req, res) {
  try {
    const { attendanceId } = req.params;
    const doc = await AttendanceModel.findById(attendanceId).lean();
    if (!doc || doc.deleted_at) {
      return res.status(404).render('error', { message: 'ไม่พบรอบเช็กชื่อ', error: { status: 404 } });
    }

    res.render('checkinForm', {
      attendance: {
        _id: String(doc._id),
        class_id: doc.class_id,
        date_str: fmtDateTH(doc.date),
        start_str: fmtTimeTH(doc.start_time),
        end_str: fmtTimeTH(doc.end_time),
        start_time: doc.start_time,
        end_time: doc.end_time,
        is_post: doc.is_post
      },
      msg: null,
      type: null
    });
  } catch (err) {
    console.error('showCheckinForm error:', err);
    res.status(500).render('error', { message: 'เกิดข้อผิดพลาด', error: err });
  }
}

/** ส่งรหัส นศ. เช็กชื่อ (รองรับทั้ง form POST และ JSON) */
// สำหรับฟอร์ม HTML action="/checkin/:attendanceId"
async function submitCheckinForm(req, res) {
  const result = await _handleCheckinCore(req);
  if (wantsJson(req)) return res.json(result);

  // ส่งกลับหน้าเดิมพร้อมข้อความ
  const type = result.ok ? 'success' : (result.status === 'not_found' || result.status === 'not_enrolled') ? 'danger' : 'warning';
  const msg  = encodeURIComponent(result.message || '');
  return res.redirect(`/checkin/${req.params.attendanceId}?type=${type}&msg=${msg}`);
}

// สำหรับ API JSON: POST /checkin/:attendanceId/json
/** ส่งรหัส นศ. เช็กชื่อแบบ JSON (POST /checkin/:attendanceId/json) */
async function submitCheckinJson(req, res) {
  try {
    const { attendanceId } = req.params;
    const studentIdRaw = (req.body.student_id || '').trim();

    // 1) ตรวจอินพุต
    if (!studentIdRaw) {
      return wantsJson(req)
        ? res.status(400).json({ ok: false, message: 'กรุณากรอกรหัสนักศึกษา' })
        : res.status(400).render('error', { message: 'กรุณากรอกรหัสนักศึกษา', error: { status: 400 } });
    }

    // 2) หาเอกสารรอบเช็กชื่อ
    const attend = await AttendanceModel.findById(attendanceId).lean();
    if (!attend || attend.deleted_at) {
      return wantsJson(req)
        ? res.status(404).json({ ok: false, message: 'ไม่พบรอบเช็กชื่อ' })
        : res.status(404).render('error', { message: 'ไม่พบรอบเช็กชื่อ', error: { status: 404 } });
    }

    // 3) หา นศ. ด้วยรหัส (logic ง่าย: แค่อยู่ในระบบพอ)
    const stu = await StudentModel.findOne({ student_id: studentIdRaw }).lean();
    if (!stu) {
      return wantsJson(req)
        ? res.json({ ok: false, status: 'not_found', label: 'ขาด', message: 'ไม่พบรหัสนักศึกษาในระบบ' })
        : res.status(403).render('error', { message: 'ไม่พบรหัสนักศึกษาในระบบ', error: { status: 403 } });
    }

    // 4) คำนวณเวลาไทย + สถานะ (เลยเวลาปิดถือว่า "มาสาย")
    const nowTH  = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Bangkok' }));
    const status = (nowTH > new Date(attend.end_time)) ? 'late' : 'present';

    // 5) เก็บลง array students.attendance[] — กันซ้ำด้วยเงื่อนไข attendance_id ยังไม่มี
    const pushDoc = {
      attendance_id: attend._id,
      class_id:      attend.class_id,
      date:          attend.date,
      start_time:    attend.start_time,
      end_time:      attend.end_time,
      checked_at:    nowTH,
      status,
      period:        attend.period ?? attend.session_no ?? null
    };

    const r = await StudentModel.updateOne(
      { _id: stu._id, 'attendance.attendance_id': { $ne: attend._id } },
      { $push: { attendance: pushDoc } }
    );

    // ถ้า modifiedCount = 0 แปลว่าเช็กซ้ำ (มีรายการนี้อยู่แล้ว)
    if (r.modifiedCount === 0) {
      // ดึงสถานะเดิมมาแจ้ง
      const s2 = await StudentModel.findOne(
        { _id: stu._id, 'attendance.attendance_id': attend._id },
        { 'attendance.$': 1 }
      ).lean();
      const old = s2?.attendance?.[0];
      const labelOld =
        old?.status === 'late' ? 'มาสาย' :
        old?.status === 'present' ? 'มา' : 'ขาด';

      if (wantsJson(req)) {
        return res.json({
          ok: false,
          status: old?.status || 'present',
          label: labelOld || 'มา',
          message: `รหัสนี้เช็กไปแล้ว (${labelOld || 'มา'})`
        });
      }
      // ฟอร์มปกติ → ให้เข้าได้เหมือนเช็กสำเร็จ
    }

    // 6) ตั้ง session เพื่อผ่าน gate ของหน้า QA
    if (!req.session.checked) req.session.checked = {};
    req.session.checked[String(attend._id)] = {
      student_id:   stu.student_id,
      student_name: stu.student_name,
      class_id:     attend.class_id,
      at:           nowTH
    };

    // 7) form ปกติ → redirect ไปหน้า QA; ถ้า fetch/json → ส่ง JSON กลับ
    if (!wantsJson(req)) {
      return res.redirect(303, `/qa1/gate/${attend._id}`);
    }

    return res.json({
      ok: true,
      status,
      label: status === 'late' ? 'มาสาย' : 'มา',
      savedToStudent: r.modifiedCount === 1,
      message: status === 'late'
        ? `รหัส ${stu.student_id} เช็กชื่อเรียบร้อย (มาสาย)`
        : `รหัส ${stu.student_id} เช็กชื่อเรียบร้อย (มา)`
    });

  } catch (err) {
    console.error('submitCheckinJson error:', err);
    return wantsJson(req)
      ? res.status(500).json({ ok: false, message: 'เกิดข้อผิดพลาด' })
      : res.status(500).render('error', { message: 'เกิดข้อผิดพลาด', error: err });
  }
}
/* ---------- core checkin logic ---------- */
async function _handleCheckinCore(req) {
  try {
    const { attendanceId } = req.params;
    const inputRaw = (req.body.student_id || '').trim();
    if (!inputRaw) return { ok:false, message:'กรุณากรอกรหัสนักศึกษา' };

    const attend = await AttendanceModel.findById(attendanceId).lean();
    if (!attend || attend.deleted_at) return { ok:false, message:'ไม่พบรอบเช็กชื่อ' };

    // normalize id + เตรียม matcher หลายแบบ
    const { keepHyphen, noHyphen } = canonId(inputRaw);
    const asNum = Number(noHyphen);
    const tryAsNumber = Number.isFinite(asNum) ? asNum : null;

    const idMatchers = [
      { student_id: keepHyphen },
      { student_id: noHyphen },
      { student_id: { $regex: `^${escapeRegex(keepHyphen)}$`, $options:'i' } },
      { student_id: { $regex: `^${escapeRegex(noHyphen)}$`,   $options:'i' } },
    ];
    if (tryAsNumber !== null) idMatchers.push({ student_id: tryAsNumber });

    // ต้องเป็นนักเรียนในคลาสนี้ (ยืดหยุ่น class_id เก็บแบบใด)
    const inThisClass = {
      $or: [
        { class_id: attend.class_id },
        { class_id: String(attend.class_id) },
        { class_id: { $elemMatch: { $in: [attend.class_id, String(attend.class_id)] } } }, // กัน array ผสม type
      ]
    };

    let stu = await StudentModel.findOne({ $and: [ { $or: idMatchers }, inThisClass ] }).lean();

    // ถ้ายังไม่เจอ ลองค้นโดยไม่ล็อกคลาสเพื่อบอกเหตุผล
    if (!stu) {
      const stuAny = await StudentModel.findOne({ $or: idMatchers }).lean();
      if (stuAny) {
        return {
          ok:false, status:'not_enrolled', label:'ขาด',
          message:`รหัสนี้มีในระบบ แต่ไม่ได้ลงคลาส ${attend.class_id}`
        };
      }
      return { ok:false, status:'not_found', label:'ขาด', message:'ไม่พบรหัสนักศึกษาในระบบ' };
    }

    // เวลาไทยปัจจุบัน + สถานะ
    const nowTH = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Bangkok' }));
    const status = (nowTH > new Date(attend.end_time)) ? 'late' : 'present';

    // กันซ้ำใน collection checkins (atomic upsert)
    const key = { attendance_id: attend._id, student_id: String(stu.student_id).trim() };
    const existed = await CheckinModel.findOneAndUpdate(
      key,
      { $setOnInsert: { ...key, class_id: attend.class_id, status, checked_at: nowTH } },
      { upsert: true, new: false }
    );
    if (existed) {
      const oldLabel = existed.status === 'late' ? 'มาสาย' : (existed.status === 'present' ? 'มา' : 'ขาด');
      return { ok:false, status:existed.status, label:oldLabel, message:`รหัสนี้เช็กไปแล้ว (${oldLabel})` };
    }

    // บันทึกลง students.attendance[] ถ้ายังไม่มี attendance_id นี้
    const pushDoc = {
      attendance_id: attend._id,
      class_id: attend.class_id,
      date: attend.date,
      start_time: attend.start_time,
      end_time: attend.end_time,
      checked_at: nowTH,
      status,
      period: attend.period ?? attend.session_no ?? null
    };
    const upd = await StudentModel.updateOne(
      { _id: stu._id, 'attendance.attendance_id': { $ne: attend._id } },
      { $push: { attendance: pushDoc } }
    );

    return {
      ok:true,
      status,
      label: status === 'late' ? 'มาสาย' : 'มา',
      savedToStudent: upd.modifiedCount === 1,
      message: status === 'late'
        ? `รหัส ${stu.student_id} เช็กชื่อเรียบร้อย (มาสาย)`
        : `รหัส ${stu.student_id} เช็กชื่อเรียบร้อย (มา)`
    };
  } catch (err) {
    console.error('handleCheckinCore error:', err);
    return { ok:false, message:'เกิดข้อผิดพลาด' };
  }
}

/* ---------- export ---------- */
module.exports = {
  // list / crud
>>>>>>> Stashed changes
  getAllAttendance,
  createAttendance,
  updateAttendance,
  deleteAttendance,
  restoreAttendance,
<<<<<<< Updated upstream
=======
  resetAttendance,
  hardDeleteAttendance,

  // post / qr / checkin
  showPostPage,
  postInfoJson,
  showCheckinForm,
  submitCheckinForm,   // ← สำหรับฟอร์ม HTML
  submitCheckinJson,   // ← สำหรับ AJAX / API
>>>>>>> Stashed changes
};
