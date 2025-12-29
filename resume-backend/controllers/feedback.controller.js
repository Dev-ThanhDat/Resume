const { StatusCodes } = require('http-status-codes');
const prisma = require('../config/prisma.config');

// Feddback - Function create a feedback
module.exports.createFeedback = async (req, res) => {
  const userId = Number(req.jwtDecoded.userId);
  const templateId = Number(req.body.templateId);
  const rating = Number(req.body.rating);
  const comment = req.body.comment;

  if (rating < 0 || rating > 5) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Đánh giá phải là số từ 0 đến 5.',
    });
  }

  try {
    const template = await prisma.template.findUnique({
      where: { id: templateId },
      select: { is_free: true },
    });

    if (!template) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Template không tồn tại.',
      });
    }

    if (!template.is_free) {
      const hasPurchased = await prisma.payment.findFirst({
        where: {
          user_id: userId,
          template_id: templateId,
          status: 'success',
        },
      });

      if (!hasPurchased) {
        return res.status(StatusCodes.FORBIDDEN).json({
          success: false,
          message: 'Bạn cần mua mẫu resume này trước khi đánh giá.',
        });
      }
    }

    const existingFeedback = await prisma.feedback.findUnique({
      where: {
        user_id_template_id: {
          user_id: userId,
          template_id: templateId,
        },
      },
    });

    if (existingFeedback) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: 'Bạn đã đánh giá mẫu resume này rồi.',
      });
    }

    const newFeedback = await prisma.feedback.create({
      data: {
        user_id: userId,
        template_id: templateId,
        rating,
        comment,
      },
    });

    const { _avg } = await prisma.feedback.aggregate({
      where: {
        template_id: templateId,
        is_blocked: false,
      },
      _avg: {
        rating: true,
      },
    });

    await prisma.template.update({
      where: { id: templateId },
      data: { average_rating: _avg.rating ?? 0 },
    });

    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: 'Gửi đánh giá thành công.',
      feedback: newFeedback,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Feddback - Function get all feedbacks for user
module.exports.getAllFeedbacksForUser = async (req, res) => {
  const templateId = Number(req.params.templateId);
  const { page = 1, limit = 10 } = req.query;
  const rating = Number(req.params.rating);

  const filters = { template_id: templateId, is_blocked: false };

  const pageNumber = parseInt(page);
  const limitNumber = parseInt(limit);
  const skip = (pageNumber - 1) * limitNumber;

  if (rating) {
    filters.rating = rating;
  }

  try {
    const [feedbacks, totalFeedbacks] = await Promise.all([
      prisma.feedback.findMany({
        where: filters,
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
        orderBy: {
          created_at: 'desc',
        },
      }),
      prisma.feedback.count({ where: filters }),
    ]);

    const totalPages = Math.ceil(totalFeedbacks / limitNumber);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy danh sách đánh giá thành công.',
      feedbacks,
      pagination: {
        totalFeedbacks,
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

// Feddback - Function get all feedbacks for admin
module.exports.getAllFeedbacksForAdmin = async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search_feeback_comment,
    search_template_title,
    search_user_username,
    rating,
    is_blocked,
  } = req.query;

  const filters = {};

  const pageNumber = parseInt(page);
  const limitNumber = parseInt(limit);
  const skip = (pageNumber - 1) * limitNumber;

  if (search_feeback_comment) {
    filters.comment = {
      contains: search_feeback_comment,
    };
  }

  if (rating) {
    filters.rating = Number(rating);
  }

  if (is_blocked === 'true' || is_blocked === 'false') {
    filters.is_blocked = is_blocked === 'true';
  }

  if (search_user_username) {
    filters.user = {
      username: {
        contains: search_user_username,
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

  try {
    const [feedbacks, totalFeedbacks] = await Promise.all([
      prisma.feedback.findMany({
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
        orderBy: {
          created_at: 'desc',
        },
      }),
      prisma.feedback.count({
        where: filters,
      }),
    ]);

    const totalPages = Math.ceil(totalFeedbacks / limitNumber);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy tất cả đánh giá thành công.',
      feedbacks,
      pagination: {
        totalFeedbacks,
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

// Feddback - Function delete a feedback
module.exports.deleteFeedback = async (req, res) => {
  const feedbackId = Number(req.params.feedbackId);

  try {
    const feedback = await prisma.feedback.findUnique({
      where: { id: feedbackId },
    });

    if (!feedback) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy đánh giá.',
      });
    }
    const templateId = feedback.template_id;

    const deletedFeedback = await prisma.feedback.delete({ where: { id: feedback.id } });

    if (!feedback.is_blocked) {
      const { _avg } = await prisma.feedback.aggregate({
        where: {
          template_id: templateId,
          is_blocked: false,
        },
        _avg: {
          rating: true,
        },
      });

      await prisma.template.update({
        where: { id: templateId },
        data: { average_rating: _avg.rating ?? 0 },
      });
    }

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Xóa đánh giá thành công.',
      feedback: deletedFeedback,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Feddback - Function update a feedback
module.exports.updateFeedback = async (req, res) => {
  const userId = Number(req.jwtDecoded.userId);
  const templateId = Number(req.body.templateId);
  const rating = Number(req.body.rating);
  const comment = req.body.comment;

  if (rating < 0 || rating > 5) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Đánh giá phải là một số từ 0 đến 5.',
    });
  }

  try {
    const updatedFeedback = await prisma.feedback.update({
      where: {
        user_id_template_id: {
          user_id: userId,
          template_id: templateId,
        },
      },
      data: {
        rating,
        comment,
      },
    });

    const { _avg } = await prisma.feedback.aggregate({
      where: {
        template_id: templateId,
        is_blocked: false,
      },
      _avg: {
        rating: true,
      },
    });

    await prisma.template.update({
      where: { id: templateId },
      data: { average_rating: _avg.rating ?? 0 },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Cập nhật đánh giá thành công.',
      feedback: updatedFeedback,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Feddback - Function block or unblock a feedback
module.exports.blockFeedback = async (req, res) => {
  const feedbackId = Number(req.params.feedbackId);

  try {
    const feedback = await prisma.feedback.findUnique({
      where: { id: feedbackId },
    });

    if (!feedback) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy đánh giá.',
      });
    }

    const updateFeedback = await prisma.feedback.update({
      where: { id: feedback.id },
      data: { is_blocked: !feedback.is_blocked },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: `Đánh giá đã được ${updateFeedback.is_blocked ? 'chặn' : 'bỏ chặn'} thành công.`,
      feedback: updateFeedback,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};
