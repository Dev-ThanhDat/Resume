const { StatusCodes } = require('http-status-codes');
// const { customAlphabet } = require('nanoid');
const prisma = require('../config/prisma.config');

// const nanoid = customAlphabet(process.env.ALPHABET_NANOID, 10);

// Payment - Function create a payment
module.exports.createPayment = async (req, res) => {
  const userId = Number(req.jwtDecoded.userId);
  const templateId = Number(req.body.templateId);
  const method = req.body.method || 'point';

  if (!userId || !templateId || !method) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Vui lòng điền đầy đủ tất cả các trường.',
    });
  }

  const allowedMethods = ['point', 'bank_transfer'];
  if (!allowedMethods.includes(method)) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Phương thức thanh toán không hợp lệ. Chỉ chấp nhận "point" hoặc "bank_transfer".',
    });
  }

  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.is_deleted || user.is_blocked) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Người dùng không hợp lệ.',
      });
    }

    const template = await prisma.template.findUnique({ where: { id: templateId } });
    if (!template || template.is_deleted || template.is_blocked) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Mẫu resume không hợp lệ.',
      });
    }

    const price_paid = method === 'point' ? template.point_price : template.direct_price;

    if (method === 'point' && user.point_balance < price_paid) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Điểm trong tài khoản không đủ.',
      });
    }

    const resultPayment = await prisma.$transaction(async (tx) => {
      if (method === 'point') {
        await tx.user.update({
          where: { id: userId },
          data: {
            point_balance: {
              decrement: price_paid,
            },
          },
        });
      }

      const payment = await tx.payment.create({
        data: {
          user_id: userId,
          template_id: templateId,
          price_paid,
          method,
          status: method === 'point' ? 'success' : 'pending',
        },
      });

      return payment;
    });

    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: 'Tạo giao dịch thanh toán thành công.',
      payment: {
        method: resultPayment.method,
        status: resultPayment.status,
        price_paid: resultPayment.price_paid,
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
// module.exports.createPayment = async (req, res) => {
//   const userId = Number(req.jwtDecoded.userId);
//   const templateId = Number(req.body.templateId);
//   const method = req.body.method || 'point';
//   const code = nanoid();

//   if (!userId || !templateId || !method) {
//     return res.status(StatusCodes.BAD_REQUEST).json({
//       success: false,
//       message: 'Vui lòng điền đầy đủ tất cả các trường.',
//     });
//   }

//   const allowedMethods = ['point', 'bank_transfer'];
//   if (!allowedMethods.includes(method)) {
//     return res.status(StatusCodes.BAD_REQUEST).json({
//       success: false,
//       message: 'Phương thức thanh toán không hợp lệ. Chỉ chấp nhận "point" hoặc "bank_transfer".',
//     });
//   }

//   try {
//     const user = await prisma.user.findUnique({ where: { id: userId } });
//     if (!user || user.is_deleted || user.is_blocked) {
//       return res.status(StatusCodes.BAD_REQUEST).json({
//         success: false,
//         message: 'Người dùng không hợp lệ.',
//       });
//     }

//     const template = await prisma.template.findUnique({ where: { id: templateId } });
//     if (!template || template.is_deleted || template.is_blocked) {
//       return res.status(StatusCodes.BAD_REQUEST).json({
//         success: false,
//         message: 'Mẫu resume không hợp lệ.',
//       });
//     }

//     const price_paid = method === 'point' ? template.point_price : template.direct_price;

//     if (method === 'point' && user.point_balance < price_paid) {
//       return res.status(StatusCodes.BAD_REQUEST).json({
//         success: false,
//         message: 'Điểm trong tài khoản không đủ.',
//       });
//     }

//     const resultPayment = await prisma.$transaction(async (tx) => {
//       if (method === 'point') {
//         await tx.user.update({
//           where: { id: userId },
//           data: {
//             point_balance: {
//               decrement: price_paid,
//             },
//           },
//         });
//       }

//       const payment = await tx.payment.create({
//         data: {
//           code: `MAX-${code}`,
//           user_id: userId,
//           template_id: templateId,
//           price_paid,
//           method,
//           status: method === 'point' ? 'success' : 'pending',
//         },
//       });

//       return payment;
//     });

//     return res.status(StatusCodes.CREATED).json({
//       success: true,
//       message: 'Tạo giao dịch thanh toán thành công.',
//       payment: {
//         code: resultPayment.code,
//         method: resultPayment.method,
//         status: resultPayment.status,
//         price_paid: resultPayment.price_paid,
//       },
//     });
//   } catch (error) {
//     return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
//       success: false,
//       message: 'Đã xảy ra lỗi máy chủ.',
//       error: error.message,
//     });
//   }
// };

// Payment - Function approve a payment
module.exports.approvePayment = async (req, res) => {
  const { template_code, email, phone } = req.body;

  if (!template_code || !email || !phone) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Cần cung cấp đầy đủ template_code, email và số điện thoại.',
    });
  }

  try {
    const user = await prisma.user.findFirst({
      where: {
        email,
        phone_number: phone,
      },
    });

    if (!user) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy người dùng với email và số điện thoại này.',
      });
    }

    // Tìm template theo template_code
    const template = await prisma.template.findUnique({
      where: { template_code },
    });

    if (!template) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy template với mã này.',
      });
    }

    const payment = await prisma.payment.findFirst({
      where: {
        user_id: user.id,
        template_id: template.id,
        status: 'pending',
        method: 'bank_transfer',
      },
    });

    if (!payment) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy đơn thanh toán đang chờ xử lý.',
      });
    }

    if (payment.status !== 'pending' || payment.method !== 'bank_transfer') {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Chỉ có thể duyệt thanh toán chuyển khoản đang chờ xử lý.',
      });
    }

    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'success',
        approved_at: new Date(),
      },
    });

    const BONUS_POINT = Number(process.env.BONUS_POINT);

    if (updatedPayment && updatedPayment.status === 'success') {
      const updatedUser = await prisma.user.update({
        where: { id: payment.user_id },
        data: {
          point_balance: {
            increment: BONUS_POINT,
          },
        },
      });

      await prisma.pointTransaction.create({
        data: {
          user_id: payment.user_id,
          type: 'topup_bonus',
          amount: BONUS_POINT,
          balance_after: updatedUser.point_balance,
          note: 'Tặng point khi admin duyệt thanh toán chuyển khoản.',
        },
      });
    }

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Duyệt thanh toán thành công.',
      payment: updatedPayment,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};
// module.exports.approvePayment = async (req, res) => {
//   const code = req.params.code;

//   if (!code) {
//     return res.status(StatusCodes.BAD_REQUEST).json({
//       success: false,
//       message: 'Mã thanh toán là bắt buộc.',
//     });
//   }

//   try {
//     const payment = await prisma.payment.findUnique({
//       where: { code },
//       include: { user: true, template: true },
//     });

//     if (!payment) {
//       return res.status(StatusCodes.NOT_FOUND).json({
//         success: false,
//         message: 'Không tìm thấy đơn thanh toán.',
//       });
//     }

//     if (payment.status !== 'pending' || payment.method !== 'bank_transfer') {
//       return res.status(StatusCodes.BAD_REQUEST).json({
//         success: false,
//         message: 'Chỉ có thể duyệt thanh toán chuyển khoản đang chờ xử lý.',
//       });
//     }

//     const updatedPayment = await prisma.payment.update({
//       where: { code },
//       data: {
//         status: 'success',
//         approved_at: new Date(),
//       },
//     });

//     const BONUS_POINT = Number(process.env.BONUS_POINT);

//     if (updatedPayment && updatedPayment.status === 'success') {
//       const updatedUser = await prisma.user.update({
//         where: { id: payment.user_id },
//         data: {
//           point_balance: {
//             increment: BONUS_POINT,
//           },
//         },
//       });

//       await prisma.pointTransaction.create({
//         data: {
//           user_id: payment.user_id,
//           type: 'topup_bonus',
//           amount: BONUS_POINT,
//           balance_after: updatedUser.point_balance,
//           note: 'Tặng point khi admin duyệt thanh toán chuyển khoản.',
//         },
//       });
//     }

//     return res.status(StatusCodes.OK).json({
//       success: true,
//       message: 'Duyệt thanh toán thành công.',
//       payment: updatedPayment,
//     });
//   } catch (error) {
//     return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
//       success: false,
//       message: 'Đã xảy ra lỗi máy chủ.',
//       error: error.message,
//     });
//   }
// };

// Payment - Function get payment by code

module.exports.getPaymentByCode = async (req, res) => {
  const code = req.params.code;

  try {
    const payment = await prisma.payment.findUnique({
      where: { code },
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
    });

    if (!payment) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Không tìm thấy thanh toán.',
      });
    }

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy thông tin thanh toán theo mã đơn thành công.',
      payment,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Payment - Function delete a payment
module.exports.deletePayment = async (req, res) => {
  const paymentId = Number(req.params.paymentId);

  try {
    const payment = await prisma.payment.findUnique({ where: { id: paymentId } });

    if (!payment) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy thanh toán.',
      });
    }

    if (payment.status === 'success') {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Không thể xóa thanh toán đã thành công.',
      });
    }

    await prisma.payment.delete({
      where: { id: paymentId },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Xóa thanh toán thành công.',
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Payment - Function get payments for user by id
module.exports.getPaymentsForUserById = async (req, res) => {
  const userId = Number(req.jwtDecoded.userId);

  try {
    const payments = await prisma.payment.findMany({
      where: {
        user_id: userId,
      },
      orderBy: {
        created_at: 'desc',
      },
      include: {
        template: {
          select: {
            id: true,
            title: true,
            preview_url: true,
            slug: true,
          },
        },
      },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy tất cả giao dịch thanh toán thành công.',
      payments,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Payment - Function get payments for admin
module.exports.getPaymentsForAdmin = async (req, res) => {
  const { page = 1, limit = 10, code, search_email, search_template_title, status, method, price_paid } = req.query;

  const filters = {};
  let orderBy = [{ created_at: 'desc' }];

  const pageNumber = parseInt(page);
  const limitNumber = parseInt(limit);
  const skip = (pageNumber - 1) * limitNumber;

  if (code) {
    filters.code = {
      contains: code,
    };
  }

  if (status) {
    filters.status = status;
  }

  if (method) {
    filters.method = method;
  }

  if (search_email) {
    filters.user = {
      email: {
        contains: search_email,
      },
    };
  }

  if (search_template_title) {
    filters.template = {
      title: {
        contains: search_template_title,
      },
    };
  }

  if (price_paid === 'asc' || price_paid === 'desc') {
    orderBy = [{ price_paid }];
  }

  try {
    const [payments, totalPayments] = await Promise.all([
      prisma.payment.findMany({
        where: filters,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true,
              avatar_url: true,
            },
          },
          template: {
            select: {
              id: true,
              title: true,
              preview_url: true,
            },
          },
        },
        skip,
        take: limitNumber,
        orderBy,
      }),
      prisma.payment.count({
        where: filters,
      }),
    ]);

    const totalPages = Math.ceil(totalPayments / limitNumber);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy danh sách thanh toán thành công.',
      payments,
      pagination: {
        totalPayments,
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
