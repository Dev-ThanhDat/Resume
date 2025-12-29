const { StatusCodes } = require('http-status-codes');
const { JwtProvider } = require('../utils/JwtProvider');

module.exports = async (req, res, next) => {
  const accessToken = req.headers?.authorization?.split(' ')[1];
  if (!accessToken) {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      success: false,
      message: 'Không có token hợp lệ.',
    });
  }

  try {
    const accessTokenDecoded = await JwtProvider.verifyToken(accessToken, process.env.ACCESS_TOKEN_SECRET_SIGNATURE);

    req.jwtDecoded = accessTokenDecoded;

    next();
  } catch (error) {
    if (error.message?.includes('jwt expired')) {
      return res.status(StatusCodes.GONE).json({
        success: false,
        message: 'Token đã hết hạn.',
      });
    }

    return res.status(StatusCodes.UNAUTHORIZED).json({
      success: false,
      message: 'Không có token hợp lệ.',
    });
  }
};
