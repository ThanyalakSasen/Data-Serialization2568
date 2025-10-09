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


var app = express();

// Middleware
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// View engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Routes
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use(['/classroom', '/allClassroom'], classroomRouter);
app.use('/attendance', attendanceRouter);
// app.use('/', require('./routes/students')); // ลบออก
app.use('/students', studentRouter); // ✅ ใช้ตัวนี้ตัวเดียว
app.use("/ta", taRouter);



// Debug Log
app.use((req,res,next) => { 
  console.log('Search', req.method, req.url); 
  next(); 
});

// catch 404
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

module.exports = app;
