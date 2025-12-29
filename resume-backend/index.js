const express = require('express');
const initRoutes = require('./routes/index.route');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const prisma = require('./config/prisma.config');
require('dotenv').config();
const path = require('path');


const app = express();
const port = process.env.PORT;

app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

initRoutes(app);

async function startServer() {
  app.listen(port, () => {
    console.log(`🚀 Máy chủ đang chạy trên cổng ${port}.`);
  });
  try {
    await prisma.$connect();
    console.log('🚀 Kết nối Prisma với cơ sở dữ liệu thành công.');
  } catch (error) {
    console.error('❗ Không thể kết nối với cơ sở dữ liệu:', error.message);
    process.exit(1);
  }
}

startServer();
