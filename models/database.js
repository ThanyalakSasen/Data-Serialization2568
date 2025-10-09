const mongoose = require("mongoose");
const AutoIncrement = require("mongoose-sequence")(mongoose);


const classroomSchema = new mongoose.Schema(
  {
    class_id: Number,
    class_name: { type: String, required: true },
    isDeleted: { type: Boolean, default: false },
    deleted_at: { type: Date, default: null },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);
classroomSchema.plugin(AutoIncrement, { inc_field: "class_id" });
const ClassroomModel = mongoose.model("Classroom", classroomSchema);

const studentSchema = new mongoose.Schema(
  {
    student_id: { type: String, required: true },
    student_name: { type: String, required: true },
    student_major: { type: String, required: true },
    student_section: { type: Number, required: true },
    student_bonus_points: { type: Number, default: 0 },
    class_id: { type: [Number], required: true },  // เก็บหลายคลาสได้
    note: { type: String, default: "" },
    isDeleted: { type: Boolean, default: false },
    deleted_at: { type: Date, default: null },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);
const StudentModel = mongoose.model("Student", studentSchema);

const attendanceSchema = new mongoose.Schema(
  {
    attendance_id: { type: Number },
    class_id: { type: Number, required: true },
    date:      { type: Date,   required: true },
    start_time:{ type: Date,   required: true },
    end_time:  { type: Date,   required: true },
    is_post:   { type: Boolean, default: false },
    deleted_at:{ type: Date, default: null },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);
attendanceSchema.plugin(AutoIncrement, { inc_field: "attendance_id" });
const AttendanceModel = mongoose.model("attendance", attendanceSchema);

const taSchema = new mongoose.Schema({
  ta_name: { type: String, required: true },
  phone: { type: String, maxlength: 10 },
  email: { type: String, default: null },
  class_id: { type: [Number], required: true },
  isDeleted: { type: Boolean, default: false }
});

const TaModel = mongoose.model('TA', taSchema);


/* Export ทั้งชื่อใหญ่/เล็ก (กันพังจากการ import ต่างแบบ) */
module.exports = {
  ClassroomModel,
  StudentModel,
  AttendanceModel,
  TaModel,

  classroomModel: ClassroomModel,
  studentModel: StudentModel,
  attendanceModel: AttendanceModel,
};
