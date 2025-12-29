const { StatusCodes } = require('http-status-codes');
const prisma = require('../config/prisma.config');

module.exports = async (req, res, next) => {
  try {
    const userIsAdmin = await prisma.user.findFirst({
      where: { id: req.jwtDecoded.userId, email: req.jwtDecoded.userEmail, role: req.jwtDecoded.userRole },
      select: { role: true },
    });

    if (userIsAdmin.role !== 'admin') {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: 'Bạn không có quyền quản trị.',
      });
    }

    next();
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};
