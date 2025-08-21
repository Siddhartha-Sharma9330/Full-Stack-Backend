require('dotenv').config();
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const mongoose = require('mongoose');
var cors = require('cors')

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/userRoutes');
var professor = require('./routes/professor');
var adminRouter = require('./routes/adminRoutes');
var questionRouter = require('./routes/questionRoutes')
var profileRouter = require('./routes/profileRoutes')

var app = express();
app.use(cors())
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/professor', professor);
app.use('/api/admin', adminRouter);
app.use('/api/question', questionRouter)
app.use('/api/profile', profileRouter)
// getting-started.js


main().catch(err => console.log(err));

async function main() {
  await mongoose.connect(process.env.MONGO_URL);

  // use `await mongoose.connect('mongodb://user:password@127.0.0.1:27017/test');` if your database has auth enabled
}

module.exports = app;
