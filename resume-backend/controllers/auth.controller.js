const { StatusCodes } = require('http-status-codes');
const bcryptjs = require('bcryptjs');
const { JwtProvider } = require('../utils/JwtProvider');
const ms = require('ms');
const prisma = require('../config/prisma.config');

// Auth - Function Signup
module.exports.signup = async (req, res) => {
  const { username, phone, email, password } = req.body;

  if (!username || !phone || !email || !password) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Vui lòng điền đầy đủ tất cả các trường.',
    });
  }

  try {
    const existedUser = await prisma.user.findUnique({ where: { email } });

    if (existedUser) {
      return res.status(StatusCodes.CONFLICT).json({
        success: false,
        message: 'Email đã được đăng ký.',
      });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);

    await prisma.user.create({
      data: {
        username,
        email,
        phone,
        password: hashedPassword,
      },
    });

    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: 'Đăng ký thành công.',
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Auth - Function Signin
module.exports.signin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Vui lòng nhập đầy đủ email và mật khẩu.',
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy người dùng.',
      });
    }

    if (user.is_deleted && user.is_blocked) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: 'Tài khoản đã bị chặn hoặc bị xóa.',
      });
    }

    if (user.is_deleted) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: 'Tài khoản đã bị xóa.',
      });
    }

    if (user.is_blocked) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: 'Tài khoản đã bị chặn.',
      });
    }

    const isPasswordValid = await bcryptjs.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Mật khẩu không chính xác.',
      });
    }

    const userInfo = {
      userId: user.id,
      userEmail: user.email,
      userRole: user.role,
    };

    const accessToken = await JwtProvider.generateToken(userInfo, process.env.ACCESS_TOKEN_SECRET_SIGNATURE, '1 days');

    const refreshToken = await JwtProvider.generateToken(
      userInfo,
      process.env.REFRESH_TOKEN_SECRET_SIGNATURE,
      '7 days',
    );

    const { password: _, ...userWithoutSensitiveFields } = user;

    return res
      .cookie('msrRefreshToken', refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: ms('7 days'),
      })
      .status(StatusCodes.OK)
      .json({
        success: true,
        message: 'Đăng nhập thành công.',
        accessToken,
        user: userWithoutSensitiveFields,
      });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Auth - Function logout
module.exports.logout = async (req, res) => {
  try {
    return res.status(StatusCodes.OK).clearCookie('msrRefreshToken').json({
      success: true,
      message: 'Đăng xuất thành công.',
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Auth - Function refreshToken
module.exports.refreshToken = async (req, res) => {
  try {
    const refreshToken = req.cookies?.msrRefreshToken;

    if (!refreshToken) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        success: false,
        message: 'Không tìm thấy refresh token trong cookies.',
      });
    }

    const refreshTokenDecoded = await JwtProvider.verifyToken(refreshToken, process.env.REFRESH_TOKEN_SECRET_SIGNATURE);

    const userInfo = {
      userId: refreshTokenDecoded.userId,
      userEmail: refreshTokenDecoded.userEmail,
      userRole: refreshTokenDecoded.userRole,
    };

    const accessToken = await JwtProvider.generateToken(userInfo, process.env.ACCESS_TOKEN_SECRET_SIGNATURE, '1 days');

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Làm mới access token thành công.',
      accessToken,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Auth - Function resetPassword
module.exports.resetPassword = async (req, res) => {
  const { oldPassword, newPassword, confirmPassword } = req.body;

  if (!oldPassword || !newPassword || !confirmPassword) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Vui lòng điền đầy đủ tất cả các trường.',
    });
  }

  if (newPassword !== confirmPassword) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Mật khẩu mới và xác nhận mật khẩu không khớp.',
    });
  }

  try {
    const user = await prisma.user.findFirst({
      where: {
        id: req.jwtDecoded.userId,
        email: req.jwtDecoded.userEmail,
        role: req.jwtDecoded.userRole,
      },
    });

    if (!user) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy người dùng.',
      });
    }

    const isPasswordValid = await bcryptjs.compare(oldPassword, user.password);

    if (!isPasswordValid) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        success: false,
        message: 'Mật khẩu cũ không đúng.',
      });
    }

    const hashedPassword = await bcryptjs.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Cập nhật mật khẩu thành công.',
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Auth - Function forgot password
module.exports.forgotPassword = async (req, res) => {
  const { email, phone, new_password } = req.body;

  if (!email || !phone || !new_password) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Vui lòng điền đầy đủ tất cả các trường.',
    });
  }

  try {
    const user = await prisma.user.findFirst({
      where: {
        email,
        phone,
      },
    });

    if (!user) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy người dùng.',
      });
    }

    const hashedPassword = await bcryptjs.hash(new_password, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
      },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Quên mật khẩu thành công.',
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};
