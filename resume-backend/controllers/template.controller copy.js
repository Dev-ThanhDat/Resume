const { StatusCodes } = require('http-status-codes');
const prisma = require('../config/prisma.config');
const slugify = require('slugify');
const fs = require('fs');
const path = require('path');

// Template - Function create a template
module.exports.createATemplate = async (req, res) => {
  // const userId = Number(req.jwtDecoded.userId);
  const userId = req.body.collaboratorId ? Number(req.body.collaboratorId) : Number(req.jwtDecoded.userId);

  const { title, point_price, direct_price, is_free, is_blocked, template_code, categoryId, levelId } = req.body;

  const deleteUploadedFile = () => {
    if (req.file) {
      const filePath = path.join(__dirname, '..', 'uploads', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  };

  if (!title || !template_code || !categoryId || !levelId || is_free == null || is_blocked == null) {
    deleteUploadedFile();
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Vui lòng điền đầy đủ các trường bắt buộc.',
    });
  }

  if (!req.file) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Hình ảnh xem trước là bắt buộc.',
    });
  }

  const titleLowerCase = title?.toLowerCase();

  try {
    const existingTemplate = await prisma.template.findFirst({
      where: { OR: [{ title: titleLowerCase }, { template_code: template_code }] },
    });

    if (existingTemplate) {
      deleteUploadedFile();
      let field = existingTemplate.title?.toLowerCase() === titleLowerCase ? 'Tiêu đề' : 'Mã';
      return res.status(StatusCodes.CONFLICT).json({
        success: false,
        message: `${field} mẫu resume already exists.`,
      });
    }

    const slug = slugify(titleLowerCase, {
      lower: true,
      strict: true,
      locale: 'vi',
      trim: true,
    });

    // const previewUrl = `/uploads/${req.file.filename}`;
    // const fullPreviewUrl = `${req.protocol}://${req.get('host')}${previewUrl}`;

    const previewFile = req.file.filename;

    const newTemplate = await prisma.template.create({
      data: {
        title: title?.toLowerCase(),
        slug,
        preview_url: previewFile,
        point_price: Number(point_price),
        direct_price: Number(direct_price),
        is_free: is_free === 'true',
        is_blocked: is_blocked === 'true',
        template_code,
        user: { connect: { id: userId } },
        category: { connect: { id: Number(categoryId) } },
        level: { connect: { id: Number(levelId) } },
      },
    });

    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: 'Tạo mẫu resume thành công.',
      template: newTemplate,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Template - Function get all template for user
module.exports.getAllTemplateForUser = async (req, res) => {
  const { page = 1, limit = 8, categoryId, levelId, is_free } = req.query;

  const filters = { is_deleted: false, is_blocked: false };
  let orderBy = [{ sold: 'desc' }];

  const pageNumber = parseInt(page);
  const limitNumber = parseInt(limit);
  const skip = (pageNumber - 1) * limitNumber;

  if (categoryId) {
    filters.categoryId = Number(categoryId);
  }

  if (levelId && levelId !== 'all') {
    filters.levelId = Number(levelId);
  }

  if (is_free === 'true' || is_free === 'false') {
    filters.is_free = is_free === 'true';
  }

  try {
    const [templates, totalTemplates] = await Promise.all([
      prisma.template.findMany({
        where: filters,
        orderBy,
        skip,
        take: limitNumber,
        omit: {
          is_deleted: true,
          is_blocked: true,
          created_at: true,
          updated_at: true,
        },
        include: {
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          level: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          _count: {
            select: {
              favorite_templates: true,
              feedbacks: true,
            },
          },
          user: {
            select: {
              id: true,
              username: true,
              avatar_url: true,
            },
          },
        },
      }),
      prisma.template.count({ where: filters }),
    ]);

    const totalPages = Math.ceil(totalTemplates / limitNumber);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy danh sách mẫu resume thành công.',
      templates,
      pagination: {
        totalTemplates,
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

// Template - Function get all template for admin
module.exports.getAllTemplateForAdmin = async (req, res) => {
  const {
    page = 1,
    limit = 10,
    search_title,
    categoryId,
    levelId,
    is_free,
    point_from,
    point_to,
    direct_from,
    direct_to,
    totalRating,
    sort_sold,
    sort_total_likes,
    is_blocked,
    is_deleted,
  } = req.query;

  const filters = {};
  let orderBy = [{ sold: 'desc' }];

  const pageNumber = parseInt(page);
  const limitNumber = parseInt(limit);
  const skip = (pageNumber - 1) * limitNumber;

  if (search_title) {
    filters.title = {
      contains: search_title,
    };
  }

  if (categoryId) {
    filters.categoryId = Number(categoryId);
  }

  if (levelId) {
    filters.levelId = Number(levelId);
  }

  if (is_free === 'true' || is_free === 'false') {
    filters.is_free = is_free === 'true';
  }

  if (point_from || point_to) {
    const pf = Number(point_from);
    const pt = Number(point_to);
    filters.point_price = {
      ...(point_from && { gte: pf }),
      ...(point_to && { lte: pt }),
    };
  }

  if (direct_from || direct_to) {
    const df = Number(direct_from);
    const dt = Number(direct_to);
    filters.direct_price = {
      ...(direct_from && { gte: df }),
      ...(direct_to && { lte: dt }),
    };
  }

  if (totalRating !== undefined && totalRating !== null) {
    const rating = Number(totalRating);
    filters.average_rating = { gte: rating, lt: rating + 1 };
  }

  if (sort_sold === 'asc' || sort_sold === 'desc') {
    orderBy = [{ sold: sort_sold }];
  }

  if (sort_total_likes === 'asc' || sort_total_likes === 'desc') {
    orderBy = [{ total_likes: sort_total_likes }];
  }

  if (is_blocked === 'true' || is_blocked === 'false') {
    filters.is_blocked = is_blocked === 'true';
  }

  if (is_deleted === 'true' || is_deleted === 'false') {
    filters.is_deleted = is_deleted === 'true';
  }

  try {
    const [templates, totalTemplates] = await Promise.all([
      prisma.template.findMany({
        where: filters,
        orderBy,
        skip,
        take: limitNumber,
        include: {
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          level: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          _count: {
            select: {
              favorite_templates: true,
              feedbacks: true,
            },
          },
          user: {
            select: {
              id: true,
              username: true,
              avatar_url: true,
              email: true,
              role: true,
            },
          },
        },
      }),
      prisma.template.count({ where: filters }),
    ]);

    const totalPages = Math.ceil(totalTemplates / limitNumber);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy danh sách mẫu resume thành công.',
      templates,
      pagination: {
        totalTemplates,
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

// Template - Function soft delete a template
module.exports.softDeleteTemplate = async (req, res) => {
  const templateId = Number(req.params.templateId);

  try {
    const template = await prisma.template.findUnique({
      where: { id: templateId },
      select: { id: true, is_deleted: true },
    });

    if (!template) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tim thấy mẫu resume.',
      });
    }

    const isDeleted = !template.is_deleted;

    const updatedTemplate = await prisma.template.update({
      where: { id: template.id },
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
      message: `${updatedTemplate.is_deleted ? 'Đã xóa' : 'Đã khôi phục'} mẫu resume thành công.`,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Template - Function delete a template
module.exports.deleteTemplate = async (req, res) => {
  const templateId = Number(req.params.templateId);

  try {
    const template = await prisma.template.findUnique({
      where: { id: templateId },
      select: { id: true, preview_url: true },
    });

    if (!template) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tim thấy mẫu resume.',
      });
    }

    if (template.preview_url) {
      const filePath = template.preview_url.replace(`${req.protocol}://${req.get('host')}/`, '');
      const absolutePath = path.join(__dirname, '..', filePath);

      if (fs.existsSync(absolutePath)) {
        fs.unlinkSync(absolutePath);
      }
    }

    await prisma.template.delete({
      where: { id: template.id },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Xóa mẫu resume thành công.',
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Template - Function update a template
module.exports.updateTemplate = async (req, res) => {
  const templateId = Number(req.params.templateId);

  const { title, point_price, direct_price, is_free, template_code, categoryId, levelId } = req.body;

  if (
    !title ||
    point_price == null ||
    direct_price == null ||
    is_free == null ||
    !template_code ||
    !categoryId ||
    !levelId
  ) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Vui lòng điền đầy đủ tất cả các trường.',
    });
  }

  try {
    const existingTemplate = await prisma.template.findUnique({
      where: { id: templateId },
    });

    if (!existingTemplate) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tim thấy mẫu resume.',
      });
    }

    const titleLowerCase = title?.toLowerCase();

    const duplicate = await prisma.template.findFirst({
      where: {
        OR: [{ title: titleLowerCase }, { template_code: template_code }],
        NOT: { id: templateId },
      },
    });

    if (duplicate) {
      let field = duplicate.title?.toLowerCase() === titleLowerCase ? 'Tiêu đề' : 'Mã';
      return res.status(StatusCodes.CONFLICT).json({
        success: false,
        message: `${field} mẫu resume đã tồn tại.`,
      });
    }

    const slug = slugify(titleLowerCase, {
      lower: true,
      strict: true,
      locale: 'vi',
      trim: true,
    });

    let previewUrl = existingTemplate?.preview_url;

    if (req.file) {
      // Xóa file cũ nếu có
      if (existingTemplate.preview_url) {
        const oldFilePath = path.join(__dirname, '..', 'uploads', existingTemplate.preview_url);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }
      previewUrl = req.file.filename;
    }

    const updatedTemplate = await prisma.template.update({
      where: { id: templateId },
      data: {
        title,
        slug,
        preview_url: previewUrl,
        point_price: Number(point_price),
        direct_price: Number(direct_price),
        is_free: is_free === 'true',
        template_code,
        category: { connect: { id: Number(categoryId) } },
        level: { connect: { id: Number(levelId) } },
      },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Cập nhật mẫu resume thành công.',
      template: updatedTemplate,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Template - Function block a template
module.exports.blockTemplate = async (req, res) => {
  const templateId = Number(req.params.templateId);

  try {
    const template = await prisma.template.findUnique({
      where: { id: templateId },
      select: { id: true, is_blocked: true },
    });

    if (!template) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tim thấy mẫu resume.',
      });
    }

    const isBlocked = !template.is_blocked;

    const updatedTemplate = await prisma.template.update({
      where: { id: template.id },
      data: {
        is_blocked: isBlocked,
      },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: updatedTemplate?.is_blocked ? 'Chặn mẫu resume thành công.' : 'Bỏ chặn resume mẫu thành công.',
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Template - Function free a template
module.exports.freeTemplate = async (req, res) => {
  const templateId = Number(req.params.templateId);

  try {
    const template = await prisma.template.findUnique({
      where: { id: templateId },
      select: { id: true, is_free: true },
    });

    if (!template) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'không tìm thấy mẫu resume.',
      });
    }

    const isFree = !template.is_free;

    const updatedTemplate = await prisma.template.update({
      where: { id: template.id },
      select: { id: true, is_free: true },
      data: {
        is_free: isFree,
      },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: updatedTemplate?.is_free
        ? 'Đã đặt mẫu resume là miễn phí thành công.'
        : 'Đã đặt mẫu resume là không miễn phí thành công.',
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Template - Function get template detail by ID
module.exports.getTemplateById = async (req, res) => {
  const { templateId, slug } = req.params;
  const userId = req.query.userId ? Number(req.query.userId) : null;

  if (!templateId && !slug) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Vui lòng cung cấp id hoặc slug của template.',
    });
  }

  try {
    const template = await prisma.template.findUnique({
      where: templateId ? { id: Number(templateId) } : { slug: slug.toLowerCase() },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        level: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        user: {
          select: {
            id: true,
            username: true,
            avatar_url: true,
            email: true,
          },
        },
        _count: {
          select: {
            favorite_templates: true,
            feedbacks: true,
          },
        },
        payments: userId ? { where: { user_id: userId, status: 'success' } } : undefined,
      },
    });

    if (!template) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy mẫu resume.',
      });
    }

    owned = false;
    if (userId) {
      const hasPaid = await prisma.payment.findFirst({
        where: {
          user_id: userId,
          template_id: template.id,
          status: 'success',
        },
      });
      const hasResume = await prisma.resume.findFirst({
        where: {
          user_id: userId,
          template_id: template.id,
        },
      });
      owned = !!hasPaid || !!hasResume;
    }

    if (template.payments) delete template.payments;

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy chi tiết mẫu resume thành công.',
      template: { ...template, owned },
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};
