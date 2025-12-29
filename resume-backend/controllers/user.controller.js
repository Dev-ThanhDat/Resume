const { StatusCodes } = require('http-status-codes');
const bcryptjs = require('bcryptjs');
const prisma = require('../config/prisma.config');
const fs = require('fs');
const path = require('path');

// User - Function admin create user
module.exports.adminCreateUser = async (req, res) => {
  const { username, phone, email, password, role } = req.body;
  if (!username || !phone || !email || !password || !role) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Vui lòng điền đầy đủ tất cả các trường.',
    });
  }

  const normalizedRole = role.toLowerCase();
  const allowedRoles = ['user', 'admin', 'collaborator'];

  if (!allowedRoles.includes(normalizedRole)) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Vai trò phải là "Người dùng" hoặc "Quản trị", "Cộng tác viên".',
    });
  }

  try {
    const existedUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existedUser) {
      return res.status(StatusCodes.CONFLICT).json({
        success: false,
        message: 'Email đã được đăng ký.',
      });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);

    const createdUser = await prisma.user.create({
      data: {
        username,
        email,
        phone,
        password: hashedPassword,
        role: normalizedRole,
      },
    });

    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: 'Tạo tài khoản người dùng thành công.',
      user: createdUser,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// User - Function get many user
module.exports.getManyUser = async (req, res) => {
  const userId = Number(req.jwtDecoded.userId);
  const { is_blocked, is_deleted, sort_point_balance, search_email, page = 1, limit = 8 } = req.query;

  const filters = {};
  let orderBy = [{ created_at: 'desc' }];

  const pageNumber = parseInt(page);
  const limitNumber = parseInt(limit);
  const skip = (pageNumber - 1) * limitNumber;

  if (is_blocked === 'true' || is_blocked === 'false') {
    filters.is_blocked = is_blocked === 'true';
  }

  if (is_deleted === 'true' || is_deleted === 'false') {
    filters.is_deleted = is_deleted === 'true';
  }

  if (userId) {
    filters.id = { not: userId };
  }

  if (search_email) {
    filters.email = {
      contains: search_email,
    };
  }

  if (sort_point_balance === 'asc' || sort_point_balance === 'desc') {
    orderBy = [{ point_balance: sort_point_balance }];
  }

  try {
    const [users, totalUsers] = await Promise.all([
      prisma.user.findMany({
        where: filters,
        orderBy,
        skip,
        take: limitNumber,
        include: {
          favorite_templates: true,
          payments: true,
          point_transactions: true,
          feedbacks: true,
          resumes: true,
          templates: true,
          _count: {
            select: {
              favorite_templates: true,
              payments: true,
            },
          },
        },
      }),
      prisma.user.count({ where: filters }),
    ]);

    const totalPages = Math.ceil(totalUsers / limitNumber);

    const usersWithoutPassword = users.map(({ password, ...rest }) => rest);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy danh sách người dùng thành công.',
      users: usersWithoutPassword,
      pagination: {
        totalUsers,
        totalPages,
        currentPage: pageNumber,
        limit: limitNumber,
      },
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// User - Function get detail a user
module.exports.getDetailAUser = async (req, res) => {
  const userId = parseInt(req.jwtDecoded.userId);

  try {
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      include: {
        _count: {
          select: {
            favorite_templates: true,
            payments: true,
            feedbacks: true,
            resumes: true,
            templates: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy người dùng.',
      });
    }

    const { password, ...userWithoutPassword } = user;

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy chi tiết người dùng thành công.',
      user: userWithoutPassword,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

module.exports.getCollaboratorsUser = async (req, res) => {
  const filters = {
    role: 'collaborator',
  };

  try {
    const collaborators = await prisma.user.findMany({
      where: filters,
      orderBy: [{ created_at: 'desc' }],
      include: {
        templates: true,
        _count: {
          select: {
            templates: true,
            payments: true,
            feedbacks: true,
          },
        },
      },
    });

    const collaboratorsWithoutPassword = collaborators.map(({ password, ...rest }) => rest);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy danh sách cộng tác viên thành công.',
      collaborators: collaboratorsWithoutPassword,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// User - Function block a user
module.exports.blockAUser = async (req, res) => {
  const userId = Number(req.params.userId);

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, is_blocked: true },
    });

    if (!user) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy người dùng.',
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        is_blocked: !user.is_blocked,
      },
      select: {
        id: true,
        username: true,
        email: true,
        is_blocked: true,
        role: true,
      },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: `${updatedUser.is_blocked ? 'Chặn' : 'Bỏ chặn'} người dùng thành công.`,
      user: updatedUser,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// User - Function soft delete a user
module.exports.softDeleteUser = async (req, res) => {
  const userId = Number(req.params.userId);

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, is_deleted: true },
    });

    if (!user) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy người dùng.',
      });
    }

    const isDeleted = !user.is_deleted;

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        is_deleted: isDeleted,
        deleted_at: isDeleted ? new Date() : null,
      },
      select: {
        id: true,
        is_deleted: true,
      },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: `${updatedUser.is_deleted ? 'Xóa mềm' : 'Khôi phục'} người dùng thành công.`,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// User - Function permanently delete a user
module.exports.permanentlyDeleteUser = async (req, res) => {
  const userId = Number(req.params.userId);

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy người dùng.',
      });
    }

    await prisma.user.delete({
      where: { id: user.id },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Xóa vĩnh viễn người dùng thành công.',
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// User - Function update user info with avatar
module.exports.updateUserInfo = async (req, res) => {
  const userId = parseInt(req.jwtDecoded.userId);
  const { username, phone } = req.body;

  // Xóa file đã upload khi có lỗi
  const deleteUploadedFile = () => {
    if (req.file) {
      const filePath = path.join(__dirname, '..', 'uploads', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  };

  if (!username && !phone && !req.file) {
    deleteUploadedFile();
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Vui lòng nhập ít nhất một trường để cập nhật.',
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, avatar_url: true },
    });

    if (!user) {
      deleteUploadedFile();
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy người dùng.',
      });
    }

    let avatarUrl = user.avatar_url;

    // Nếu có file upload thì cập nhật avatar_url
    if (req.file) {
      avatarUrl = req.file.filename;

      // Xóa avatar cũ nếu tồn tại (tránh rác)
      if (user.avatar_url) {
        const oldFilePath = path.join(__dirname, '..', 'uploads', path.basename(user.avatar_url));
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        username: username || undefined,
        phone: phone || undefined,
        avatar_url: avatarUrl || undefined,
      },
      select: {
        id: true,
        username: true,
        email: true,
        phone: true,
        avatar_url: true,
        role: true,
      },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Cập nhật thông tin người dùng thành công.',
      user: updatedUser,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};
