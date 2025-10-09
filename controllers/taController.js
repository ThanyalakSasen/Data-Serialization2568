const TA = require("../models/database").TaModel;
const Classroom = require("../models/database").ClassroomModel;

exports.getAllTAs = async (req, res) => {
  try {
    const classItem = await Classroom.findOne({
      class_id: Number(req.params.class_id), // แปลงเป็น Number
    });

    if (!classItem) return res.status(404).send("Classroom not found");

    const taList = await TA.find({
      class_id: classItem.class_id,
      isDeleted: false, // แสดงเฉพาะ TA ที่ยังไม่ลบ
    });

    res.render("allTAs", { classItem, taList });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
};

exports.create = async (req, res) => {
  try {
    const { ta_name, phone, email } = req.body;
    const class_id = Number(req.params.class_id); // แปลงเป็น Number
    if (isNaN(class_id)) return res.status(400).send("Invalid class_id");

    // ตรวจสอบว่ามี TA นี้ในฐานข้อมูลแล้วหรือยัง (เช็คด้วยชื่อ + email)
    let ta = await TA.findOne({ ta_name, email: email || null });

    if (ta) {
      // ถ้า TA มีอยู่แล้ว ให้เพิ่ม class_id เข้าไปใน array ถ้ายังไม่มี
      if (!ta.class_id.includes(class_id)) {
        ta.class_id.push(class_id);
        ta.isDeleted = false; // กู้คืนถ้าเคยลบ
        await ta.save();
      }
    } else {
      // ถ้าไม่มี TA นี้ ให้สร้างใหม่
      ta = new TA({
        ta_name,
        phone,
        email: email || null,
        class_id: [class_id],
        isDeleted: false,
      });

      await ta.save();
    }

    res.redirect(`/ta/allTAs/${class_id}`);
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
};

// exports.create = async (req, res) => {
//   try {
//     const { ta_name, phone, email } = req.body;
//     const class_id = Number(req.params.class_id);
//     if (isNaN(class_id)) return res.status(400).send("Invalid class_id");

//     const classItem = await Classroom.findOne({ class_id });
//     if (!classItem) return res.status(404).send("Classroom not found");

//     await TA.create({
//       class_id: [classItem.class_id],
//       ta_name,
//       phone,
//       email
//     });

//     res.redirect(`/ta/allTAs/${classItem.class_id}`);
//   } catch (error) {
//     console.error(error);
//     res.status(500).send(error.message);
//   }
// };

// แสดงฟอร์มแก้ไข TA
exports.getEditTA = async (req, res) => {
  try {
    const ta = await TA.findById(req.params.ta_id);
    if (!ta) return res.status(404).send("TA not found");

    res.render("editTA", { ta }); // ส่งข้อมูล TA ไปให้ view
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
};

// บันทึกการแก้ไข TA
exports.updateTA = async (req, res) => {
  try {
    const { ta_name, phone, email } = req.body;
    const ta_id = req.params.ta_id;

    const ta = await TA.findById(ta_id);
    if (!ta) return res.status(404).send("TA not found");

    // อัปเดตค่า
    ta.ta_name = ta_name;
    ta.phone = phone;
    ta.email = email;

    await ta.save();

    res.redirect(`/ta/allTAs/${ta.class_id[0]}`); // กลับไปหน้ารายชื่อ TA
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
};

// ลบ TA แบบ Soft Delete
exports.softDeleteTA = async (req, res) => {
  try {
    const ta_id = req.params.ta_id;
    const class_id = Number(req.query.class_id); // แปลงเป็น Number

    const ta = await TA.findById(ta_id);
    if (!ta) return res.status(404).send("TA not found");
    ta.isDeleted = true; // ทำเครื่องหมายว่า TA ถูกลบ
    await ta.save();
    res.redirect(`/ta/allTAs/${class_id}`); // กลับไปหน้ารายชื่อ TA
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
};
exports.getDeletedTAs = async (req, res) => {
  try {
    const class_id = Number(req.params.class_id); // แปลงเป็น Number
    if (isNaN(class_id)) return res.status(400).send("Invalid class_id");

    const classItem = await Classroom.findOne({ class_id });
    if (!classItem) return res.status(404).send("Classroom not found");

    // ดึง TA ที่ถูกลบ (isDeleted = true)
    const taList = await TA.find({ class_id, isDeleted: true });

    // ส่ง taList เข้า view
    res.render("historyTAs", { classItem, taList });
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
};

// กู้คืน TA
exports.restoreTA = async (req, res) => {
  try {
    const { ta_id, class_id } = req.query;

    const taItem = await TA.findById(ta_id);
    if (!taItem) return res.status(404).send("TA not found");

    taItem.isDeleted = false; // กู้คืน
    await taItem.save();

    res.redirect(`/ta/allTAs/${class_id}`);
  } catch (error) {
    console.error(error);
    res.status(500).send(error.message);
  }
};
