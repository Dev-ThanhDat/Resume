const { StatusCodes } = require('http-status-codes');
const prisma = require('../config/prisma.config');
const slugify = require('slugify');

// Category - Function create a category
module.exports.createACategory = async (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Tên danh mục là bắt buộc.',
    });
  }

  const nameLowerCase = name.toLowerCase();

  try {
    const existingCategory = await prisma.category.findUnique({
      where: { name: nameLowerCase },
    });

    if (existingCategory) {
      return res.status(StatusCodes.CONFLICT).json({
        success: false,
        message: 'Tên danh mục đã tồn tại.',
      });
    }

    const slug = slugify(nameLowerCase, {
      lower: true,
      strict: true,
      locale: 'vi',
      trim: true,
    });

    const maxCategory = await prisma.category.findFirst({
      orderBy: { position: 'desc' },
      select: { position: true },
    });

    const newPosition = maxCategory ? maxCategory.position + 1 : 1;

    const newCategory = await prisma.category.create({
      data: {
        name: nameLowerCase,
        slug,
        position: newPosition,
      },
    });

    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: 'Tạo danh mục thành công.',
      category: newCategory,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Category - Function get all categories for user
module.exports.getAllCategoriesForUser = async (req, res) => {
  const { limit = 8 } = req.query;
  const limitNumber = parseInt(limit);

  try {
    const categories = await prisma.category.findMany({
      where: { is_blocked: false },
      take: limitNumber,
      orderBy: [{ position: 'asc' }, { created_at: 'desc' }],
      select: {
        id: true,
        name: true,
        position: true,
      },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy danh sách danh mục thành công.',
      categories,
      limit: limitNumber,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Category - Function get all categories for admin
module.exports.getAllCategoriesForAdmin = async (req, res) => {
  const { is_blocked, sort_position, sort_total_templates, search_category, page = 1, limit = 10 } = req.query;

  const filters = {};
  let orderBy = [];

  const pageNumber = parseInt(page);
  const limitNumber = parseInt(limit);
  const skip = (pageNumber - 1) * limitNumber;

  if (is_blocked === 'true' || is_blocked === 'false') {
    filters.is_blocked = is_blocked === 'true';
  }

  if (search_category) {
    filters.name = {
      contains: search_category?.toLowerCase(),
    };
  }

  if (sort_position === 'asc' || sort_position === 'desc') {
    orderBy = [{ position: sort_position }, { created_at: 'desc' }];
  }

  if (sort_total_templates === 'asc' || sort_total_templates === 'desc') {
    orderBy = [{ total_templates: sort_total_templates }];
  }

  try {
    const [categories, totalCategories] = await Promise.all([
      prisma.category.findMany({
        where: filters,
        orderBy,
        skip,
        take: limitNumber,
      }),
      prisma.category.count({ where: filters }),
    ]);

    const totalPages = Math.ceil(totalCategories / limitNumber);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy danh sách danh mục thành công.',
      categories,
      pagination: {
        totalCategories,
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

// Category - Function update a category
module.exports.updateCategory = async (req, res) => {
  const categoryId = parseInt(req.params.categoryId);
  const { name, position, is_blocked } = req.body;

  if (!name || is_blocked == null || !position) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Vui lòng điền đầy đủ tất cả các trường.',
    });
  }

  try {
    const category = await prisma.category.findUnique({ where: { id: categoryId } });

    if (!category) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy danh mục.',
      });
    }

    const existing = await prisma.category.findFirst({
      where: {
        name: name?.toLowerCase(),
        id: {
          not: category.id,
        },
      },
    });

    if (existing) {
      return res.status(StatusCodes.CONFLICT).json({
        success: false,
        message: 'Tên danh mục đã tồn tại.',
      });
    }

    const slug = slugify(name, {
      lower: true,
      locale: 'vi',
      strict: true,
      trim: true,
    });

    if (is_blocked) {
      const templateCount = await prisma.template.count({
        where: { categoryId: categoryId },
      });

      if (templateCount > 0) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: `Danh mục "${category.name}" đang được sử dụng bởi ${templateCount} template, không thể chặn.`,
        });
      }
    }

    const updatedCategory = await prisma.category.update({
      where: { id: category.id },
      data: {
        name: name?.toLowerCase(),
        slug,
        position: Number(position),
        is_blocked,
      },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Cập nhật danh mục thành công.',
      category: updatedCategory,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Category - Function delete a category
module.exports.deleteCategory = async (req, res) => {
  const categoryId = Number(req.params.categoryId);

  try {
    const category = await prisma.category.findUnique({ where: { id: categoryId } });

    if (!category) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy danh mục.',
      });
    }

    const templateCount = await prisma.template.count({
      where: { categoryId: categoryId },
    });

    if (templateCount > 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: `Danh mục "${category.name}" đang được sử dụng bởi ${templateCount} template, không thể xóa.`,
      });
    }

    await prisma.category.delete({ where: { id: category.id } });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Xóa danh mục thành công.',
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};
