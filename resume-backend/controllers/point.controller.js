const { StatusCodes } = require('http-status-codes');
const prisma = require('../config/prisma.config');

// Point Transaction - Function create a point transaction
module.exports.createAdminGivePoint = async (req, res) => {
  const email = req.params.email;
  const { phone, point, note } = req.body;

  if (!point || isNaN(point) || Number(point) <= 0) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Điểm phải là một số dương.',
    });
  }

  try {
    const userByEmail = await prisma.user.findFirst({ where: { email } });

    if (!userByEmail || userByEmail.is_deleted) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy người dùng theo email hoặc người dùng đã bị xóa.',
      });
    }

    // 2. Kiểm tra phone nếu có
    if (phone && userByEmail.phone !== phone) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Số điện thoại không khớp với email.',
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userByEmail?.id },
      data: {
        point_balance: {
          increment: point,
        },
      },
    });

    const pointTransaction = await prisma.pointTransaction.create({
      data: {
        user_id: userByEmail?.id,
        type: 'admin_give',
        amount: point,
        balance_after: updatedUser.point_balance,
        note,
      },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: `Quản trị đã cộng ${point} điểm cho người dùng ${userByEmail.email} thành công.`,
      transaction: pointTransaction,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Point Transaction - Function get transaction history for user
module.exports.getTransactionHistoryForUser = async (req, res) => {
  const userId = Number(req.jwtDecoded.userId);

  const { page = 1, limit = 10, type, sort_date } = req.query;

  const filters = { user_id: userId };
  let orderBy = [{ created_at: 'desc' }];

  const pageNumber = parseInt(page);
  const limitNumber = parseInt(limit);
  const skip = (pageNumber - 1) * limitNumber;

  if (type) {
    filters.type = type;
  }

  if (sort_date === 'asc' || sort_date === 'desc') {
    orderBy = [{ created_at: sort_date }];
  }

  try {
    const [pointTransactions, totalPointTransactions] = await Promise.all([
      prisma.pointTransaction.findMany({
        where: filters,
        orderBy,
        skip,
        take: limitNumber,
      }),
      prisma.pointTransaction.count({ where: filters }),
    ]);

    const totalPages = Math.ceil(totalPointTransactions / limitNumber);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy lịch sử giao dịch điểm thành công.',
      pointTransactions,
      pagination: {
        totalPointTransactions,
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

// Point Transaction - Function get transaction history for admin
module.exports.getTransactionHistoryForAdmin = async (req, res) => {
  const { page = 1, limit = 9, search_email, type, exact_date, amount_from, amount_to } = req.query;

  const filters = {};
  let orderBy = [{ created_at: 'desc' }];

  const pageNumber = parseInt(page);
  const limitNumber = parseInt(limit);
  const skip = (pageNumber - 1) * limitNumber;

  if (search_email) {
    filters.user = {
      email: {
        contains: search_email,
      },
    };
  }

  if (type === 'topup_bonus' || type === 'admin_give' || type === 'admin_adjust') {
    filters.type = type;
  }

  if (amount_from || amount_to) {
    const pf = Number(amount_from);
    const pt = Number(amount_to);
    filters.amount = {
      ...(amount_from && { gte: pf }),
      ...(amount_to && { lte: pt }),
    };
  }

  if (exact_date) {
    const start = new Date(exact_date);
    const end = new Date(start);
    end.setDate(start.getDate() + 1);

    filters.created_at = {
      gte: start,
      lt: end,
    };
  }

  try {
    const [pointTransactions, totalPointTransactions] = await Promise.all([
      prisma.pointTransaction.findMany({
        where: filters,
        orderBy,
        skip,
        take: limitNumber,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true,
              avatar_url: true,
            },
          },
        },
      }),
      prisma.pointTransaction.count({ where: filters }),
    ]);

    const totalPages = Math.ceil(totalPointTransactions / limitNumber);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy tất cả giao dịch điểm thành công.',
      pointTransactions,
      pagination: {
        totalPointTransactions,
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
