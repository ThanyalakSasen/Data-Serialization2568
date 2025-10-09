// middlewares/mustCheckedIn.js
module.exports = function mustCheckedIn(req, res, next) {
  const { attendanceId } = req.params || {};
  const map = (req.session && req.session.checked) || {};
  if (attendanceId && map[attendanceId] && map[attendanceId].student_id) return next();
  return res.status(403).render('error', { message: 'ต้องเช็กชื่อก่อนจึงเข้าได้', error: { status: 403 } });
};
