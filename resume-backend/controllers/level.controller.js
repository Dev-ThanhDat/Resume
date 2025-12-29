const { StatusCodes } = require('http-status-codes');
const prisma = require('../config/prisma.config');
const slugify = require('slugify');

// Level - Function create a level
module.exports.createALevel = async (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Tên cấp độ là bắt buộc.',
    });
  }

  const nameLowerCase = name.toLowerCase();

  try {
    const existingLevel = await prisma.level.findUnique({
      where: { name: nameLowerCase },
    });

    if (existingLevel) {
      return res.status(StatusCodes.CONFLICT).json({
        success: false,
        message: 'Tên cấp độ đã tồn tại.',
      });
    }

    const slug = slugify(nameLowerCase, {
      lower: true,
      strict: true,
      locale: 'vi',
      trim: true,
    });

    const maxLevel = await prisma.level.findFirst({
      orderBy: { position: 'desc' },
      select: { position: true },
    });

    const newPosition = maxLevel ? maxLevel.position + 1 : 1;

    const newLevel = await prisma.level.create({
      data: {
        name: nameLowerCase,
        slug,
        position: newPosition,
      },
    });

    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: 'Tạo cấp độ thành công.',
      level: newLevel,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Level - Function get all levels for user
module.exports.getAlllevelForUser = async (req, res) => {
  const { limit = 10 } = req.query;
  const limitNumber = parseInt(limit);

  try {
    const levels = await prisma.level.findMany({
      where: { is_blocked: false },
      take: limitNumber,
      orderBy: [{ position: 'desc' }, { created_at: 'desc' }],
      select: {
        id: true,
        name: true,
        position: true,
      },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy danh sách cấp độ thành công.',
      levels,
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

// Level - Function get all levels for admin
module.exports.getAllLevelsForAdmin = async (req, res) => {
  const { is_blocked, sort_position, sort_total_templates, search_level, page = 1, limit = 10 } = req.query;

  const filters = {};
  let orderBy = [];

  const pageNumber = parseInt(page);
  const limitNumber = parseInt(limit);
  const skip = (pageNumber - 1) * limitNumber;

  if (is_blocked === 'true' || is_blocked === 'false') {
    filters.is_blocked = is_blocked === 'true';
  }

  if (search_level) {
    filters.name = {
      contains: search_level?.toLowerCase(),
    };
  }

  if (sort_position === 'asc' || sort_position === 'desc') {
    orderBy = [{ position: sort_position }, { created_at: 'desc' }];
  }

  if (sort_total_templates === 'asc' || sort_total_templates === 'desc') {
    orderBy = [{ total_templates: sort_total_templates }];
  }

  try {
    const [levels, totalLevels] = await Promise.all([
      prisma.level.findMany({
        where: filters,
        orderBy,
        skip,
        take: limitNumber,
      }),
      prisma.level.count({ where: filters }),
    ]);

    const totalPages = Math.ceil(totalLevels / limitNumber);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy danh sách cấp độ thành công.',
      levels,
      pagination: {
        totalLevels,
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

// Level - Function update a level
module.exports.updateLevel = async (req, res) => {
  const levelId = parseInt(req.params.levelId);
  const { name, position, is_blocked } = req.body;

  if (!name || is_blocked == null || !position) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Vui lòng điền đầy đủ tất cả các trường.',
    });
  }

  try {
    const level = await prisma.level.findUnique({ where: { id: levelId } });

    if (!level) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy cấp độ.',
      });
    }

    const existing = await prisma.level.findFirst({
      where: {
        name: name?.toLowerCase(),
        id: {
          not: level.id,
        },
      },
    });

    if (existing) {
      return res.status(StatusCodes.CONFLICT).json({
        success: false,
        message: 'Tên cấp độ đã tồn tại.',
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
        where: { levelId: levelId },
      });

      if (templateCount > 0) {
        return res.status(StatusCodes.BAD_REQUEST).json({
          success: false,
          message: `Cập độ "${level.name}" đang được sử dụng bởi ${templateCount} template, không thể chặn.`,
        });
      }
    }

    const updatedLevel = await prisma.level.update({
      where: { id: level.id },
      data: {
        name: name?.toLowerCase(),
        slug,
        position: Number(position),
        is_blocked,
      },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Cập nhật cấp độ thành công.',
      level: updatedLevel,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Level - Function delete a level
module.exports.deleteLevel = async (req, res) => {
  const levelId = Number(req.params.levelId);

  try {
    const level = await prisma.level.findUnique({ where: { id: levelId } });

    if (!level) {
      return res.status(StatusCodes.NOT_FOUND).json({
        success: false,
        message: 'Không tìm thấy cấp độ.',
      });
    }

    const templateCount = await prisma.template.count({
      where: { levelId: levelId },
    });

    if (templateCount > 0) {
      return res.status(StatusCodes.BAD_REQUEST).json({
        success: false,
        message: `Cập độ "${level.name}" đang được sử dụng bởi ${templateCount} template, không thể xóa.`,
      });
    }

    await prisma.level.delete({ where: { id: level.id } });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Xóa cấp độ thành công.',
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};
