// middlewares/multerErrorHandler.js
const { StatusCodes } = require('http-status-codes');
const multer = require('multer');

const multerErrorHandler = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    let message = 'Lỗi khi tải tệp lên.';
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Tệp quá lớn. Kích thước tối đa là 2MB.';
    }
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message,
    });
  } else if (err) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: err.message || 'Đã xảy ra lỗi khi tải tệp lên.',
    });
  }
  next();
};

module.exports = multerErrorHandler;
