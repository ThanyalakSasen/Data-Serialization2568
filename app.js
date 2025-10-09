<<<<<<< Updated upstream
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const mongoose = require('mongoose');

// Config DB
const connectionString = 'mongodb://127.0.0.1:27017/testDataSer';

mongoose.connect(connectionString)
.then(() => {
  console.log('MongoDB Connected successfully to:', connectionString);
  console.log('Database Name:', mongoose.connection.db.databaseName);
})
.catch(err => {
  console.error('MongoDB Connection Error:', err);
  process.exit(1);
});

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var classroomRouter = require('./routes/classrooms');
var attendanceRouter = require('./routes/attendance');
var studentRouter = require('./routes/students');
var taRouter = require('./routes/taRoute');

=======
var createError   = require('http-errors');
var express       = require('express');
var path          = require('path');
var cookieParser  = require('cookie-parser');
var logger        = require('morgan');
const mongoose    = require('mongoose');

// (ถ้ามี express-session อยู่แล้วในโปรเจ็กต์) require ไว้ได้เลย
const session     = require('express-session');   // <-- แค่ require, ไม่ได้ "เพิ่ม" แพ็กเกจใหม่
>>>>>>> Stashed changes

// ---------------- DB Connect ----------------
const connectionString = 'mongodb://127.0.0.1:27017/testDataSer';
mongoose.connect(connectionString)
  .then(() => {
    console.log('MongoDB Connected successfully to:', connectionString);
    console.log('Database Name:', mongoose.connection.db.databaseName);
  })
  .catch(err => {
    console.error('MongoDB Connection Error:', err);
    process.exit(1);
  });

<<<<<<< Updated upstream
// Middleware
=======
// **ต้องประกาศ app ก่อนใช้ app.use ทุกตัว**
var app = express();                               // <-- ย้ายขึ้นมาไว้ก่อน

// ---------------- Middlewares ----------------
>>>>>>> Stashed changes
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
<<<<<<< Updated upstream
app.use(express.static(path.join(__dirname, 'public')));
=======

// session (ใช้ได้เพราะตอนนี้ app มีค่าแล้ว)
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 2 * 60 * 60 * 1000 } // 2 ชม.
}));

app.use(express.static(path.join(__dirname, 'public')));

// ---------------- View engine ----------------
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// ---------------- Routers ----------------
var indexRouter      = require('./routes/index');
var usersRouter      = require('./routes/users');
var classroomRouter  = require('./routes/classrooms');
var attendanceRouter = require('./routes/attendance');
var studentRouter    = require('./routes/students');
var taRouter         = require('./routes/taRoute');
var checkinRouter    = require('./routes/checkin');
var qa1Router = require('./routes/qa1'); 
>>>>>>> Stashed changes

// View engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Routes
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use(['/classroom', '/allClassroom'], classroomRouter);
app.use('/attendance', attendanceRouter);
<<<<<<< Updated upstream
// app.use('/', require('./routes/students')); // ลบออก
app.use('/students', studentRouter); // ✅ ใช้ตัวนี้ตัวเดียว
app.use("/ta", taRouter);



// Debug Log
app.use((req,res,next) => { 
=======
app.use('/students', studentRouter);
app.use('/ta', taRouter);
app.use('/checkin', checkinRouter);
app.use('/qa1', qa1Router); 

// debug
app.use((req, res, next) => { 
>>>>>>> Stashed changes
  console.log('Search', req.method, req.url); 
  next(); 
});

<<<<<<< Updated upstream
// catch 404
=======
// 404
>>>>>>> Stashed changes
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;                              // export แค่ครั้งเดียวท้ายไฟล์
