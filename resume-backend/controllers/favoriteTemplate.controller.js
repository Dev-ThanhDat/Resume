const { StatusCodes } = require('http-status-codes');
const prisma = require('../config/prisma.config');

// Favorite Template - Function favorite a template
module.exports.favoriteTemplate = async (req, res) => {
  const userId = req.jwtDecoded.userId;
  const templateId = Number(req.params.templateId);

  try {
    const template = await prisma.template.findUnique({
      where: { id: templateId },
      select: { id: true },
    });

    if (!template) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy mẫu resume.',
      });
    }

    const favoriteKey = {
      user_id_template_id: {
        user_id: userId,
        template_id: template.id,
      },
    };

    const existingFavorite = await prisma.favoriteTemplate.findUnique({
      where: favoriteKey,
    });

    if (existingFavorite) {
      await prisma.$transaction([
        prisma.favoriteTemplate.delete({ where: favoriteKey }),

        prisma.template.update({
          where: { id: template.id },
          data: {
            total_likes: {
              decrement: 1,
            },
          },
        }),
      ]);

      return res.status(StatusCodes.OK).json({
        success: true,
        liked: false,
        message: 'Đã bỏ yêu thích mẫu resume.',
      });
    } else {
      await prisma.$transaction([
        prisma.favoriteTemplate.create({
          data: {
            user: { connect: { id: userId } },
            template: { connect: { id: template.id } },
          },
        }),

        prisma.template.update({
          where: { id: template.id },
          data: {
            total_likes: {
              increment: 1,
            },
          },
        }),
      ]);

      return res.status(StatusCodes.OK).json({
        success: true,
        liked: true,
        message: 'Đã yêu thích mẫu resume.',
      });
    }
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Favorite Template - Function get favorites by user ID
module.exports.getFavoritesByUserId = async (req, res) => {
  const userId = req.jwtDecoded.userId;

  try {
    const likedTemplates = await prisma.favoriteTemplate.findMany({
      where: { user_id: userId },
      include: {
        template: true,
      },
    });

    const templates = likedTemplates.map((item) => item.template);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy danh sách mẫu resume đã yêu thích thành công.',
      templates,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};
