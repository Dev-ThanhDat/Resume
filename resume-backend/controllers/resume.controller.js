const { StatusCodes } = require('http-status-codes');
const prisma = require('../config/prisma.config');
const slugify = require('slugify');
const fs = require('fs');
const path = require('path');

// Resume - Function create a new resume
module.exports.createResume = async (req, res) => {
  const userId = Number(req.jwtDecoded.userId);

  const { title, template_id } = req.body;

  if (!template_id || !title) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Title and template id are required.',
    });
  }

  const slug = slugify(`${title}-${Date.now()}`, {
    lower: true,
    strict: true,
    locale: 'vi',
    trim: true,
  });

  const defaultSections = [
    'summary',
    'educations',
    'skills',
    'workExperiences',
    'projects',
    'certificates',
    'hobbies',
    'activities',
    'awards',
  ];
  const leftDefault = ['educations', 'skills', 'hobbies', 'certificates', 'awards'];

  try {
    const existingResume = await prisma.resume.findFirst({
      where: {
        user_id: userId,
        template_id: Number(template_id),
      },
    });

    if (existingResume) {
      return res.status(StatusCodes.CONFLICT).json({
        success: false,
        message: 'Bạn đã tạo resume với mẫu này rồi.',
        resume: existingResume,
      });
    }

    const newResume = await prisma.resume.create({
      data: {
        title,
        slug,
        template_id: Number(template_id),
        user_id: userId,
        educations: { create: [] },
        skills: { create: [] },
        experiences: { create: [] },
        projects: { create: [] },
        certificates: { create: [] },
        hobbies: { create: [] },
        activities: { create: [] },
        awards: { create: [] },
        section_orders: {
          create: defaultSections.map((s, i) => ({
            section: s,
            position: i,
            column: leftDefault.includes(s) ? 'left' : 'right',
          })),
        },
      },
    });

    await prisma.template.update({
      where: { id: Number(template_id) },
      data: {
        used_by_count: {
          increment: 1,
        },
      },
    });

    return res.status(StatusCodes.CREATED).json({
      success: true,
      message: 'Resume created successfully.',
      resume: newResume,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Resume - Function update resume title
module.exports.updateTitleResume = async (req, res) => {
  const userId = Number(req.jwtDecoded.userId);
  const resumeId = Number(req.params.resumeId);
  const { title } = req.body;

  if (!title) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: 'Tiêu đề là bắt buộc.',
    });
  }

  const slug = slugify(`${title}-${Date.now()}`, {
    lower: true,
    strict: true,
    locale: 'vi',
    trim: true,
  });

  try {
    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
    });

    if (!resume || resume.user_id !== userId) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: 'Bạn không có quyền cập nhật resume này.',
      });
    }

    const updatedResume = await prisma.resume.update({
      where: { id: resumeId },
      data: {
        title,
        slug,
      },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Cập nhật tiêu đề resume thành công.',
      resume: updatedResume,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Resume - Function get resumes by user
exports.getResumesByUser = async (req, res) => {
  const userId = Number(req.jwtDecoded.userId);
  const { page = 1, limit = 8 } = req.query;

  const pageNumber = parseInt(page);
  const limitNumber = parseInt(limit);
  const skip = (pageNumber - 1) * limitNumber;

  try {
    const [resumes, totalResumes] = await Promise.all([
      prisma.resume.findMany({
        where: { user_id: userId },
        orderBy: { updated_at: 'desc' },
        skip,
        take: limitNumber,
        include: {
          educations: true,
          skills: true,
          experiences: true,
          projects: true,
          certificates: true,
          hobbies: true,
          activities: true,
          awards: true,
          section_orders: true,
          template: {
            select: {
              template_code: true,
            },
          },
        },
      }),
      prisma.resume.count({ where: { user_id: userId } }),
    ]);

    const totalPages = Math.ceil(totalResumes / limitNumber);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy danh sách resume thành công.',
      resumes: resumes,
      pagination: {
        totalResumes,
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

// Resume - Function get resume by id
module.exports.getResumeById = async (req, res) => {
  const userId = Number(req.jwtDecoded.userId);

  const resumeId = Number(req.params.resumeId);

  try {
    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
      include: {
        educations: true,
        skills: true,
        experiences: true,
        projects: true,
        certificates: true,
        hobbies: true,
        activities: true,
        awards: true,
        section_orders: true,
        template: {
          select: {
            template_code: true,
          },
        },
      },
    });

    if (!resume || resume.user_id !== userId) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: 'Bạn không có quyền xem resume này.',
      });
    }

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Lấy resume thành công.',
      resume,
    });
  } catch (error) {
    console.error(error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

module.exports.updateResume = async (req, res) => {
  const userId = Number(req.jwtDecoded.userId);
  const resumeId = Number(req.params.resumeId);

  const {
    color_hex,
    email,
    phone,
    dob,
    language,
    font,
    username,
    job_title,
    address,
    website,
    summary,
    educations = [],
    skills = [],
    workExperiences = [],
    projects = [],
    certificates = [],
    hobbies = [],
    activities = [],
    awards = [],
    section_orders = [],
  } = req.body;

  const defaultSections = [
    'summary',
    'educations',
    'skills',
    'workExperiences',
    'projects',
    'certificates',
    'hobbies',
    'activities',
    'awards',
  ];

  try {
    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
    });

    if (!resume || resume.user_id !== userId) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: 'Bạn không có quyền chỉnh sửa resume này.',
      });
    }

    let avatarUrl = resume.avatar_url;
    if (req.file) {
      if (resume.avatar_url) {
        const oldPath = path.join(__dirname, '..', 'uploads', resume.avatar_url);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      avatarUrl = req.file.filename;
    }

    const parseArray = (data) => (Array.isArray(data) ? data : JSON.parse(data || '[]'));

    let parsedSectionOrders = parseArray(section_orders);

    if (!parsedSectionOrders || parsedSectionOrders.length === 0) {
      parsedSectionOrders = defaultSections.map((section) => ({ section }));
    }

    const leftDefault = ['educations', 'skills', 'hobbies', 'certificates', 'awards'];

    parsedSectionOrders = parsedSectionOrders.map((s, i) => {
      let column = s.column;
      if (!column) {
        column = leftDefault.includes(s.section) ? 'left' : 'right';
      }
      return {
        section: s.section,
        position: s.position ?? i,
        column,
      };
    });

    const updatedResume = await prisma.resume.update({
      where: { id: resumeId },
      data: {
        color_hex,
        email,
        phone,
        dob,
        language,
        font,
        username,
        job_title,
        address,
        website,
        summary,
        avatar_url: avatarUrl,
        educations: {
          deleteMany: {},
          create: parseArray(educations).map((e) => ({
            school: e.school ?? null,
            subjects: e.subjects ?? null,
            start_date: e.start_date ?? null,
            end_date: e.end_date ?? null,
            description: e.description ?? null,
          })),
        },
        skills: {
          deleteMany: {},
          create: parseArray(skills).map((s) => ({
            name: s.name ?? null,
            description: s.description ?? null,
            rating: s.rating ?? null,
          })),
        },
        experiences: {
          deleteMany: {},
          create: parseArray(workExperiences).map((exp) => ({
            company: exp.company ?? null,
            position: exp.position ?? null,
            description: exp.description ?? null,
            start_date: exp.start_date ?? null,
            end_date: exp.end_date ?? null,
          })),
        },
        projects: {
          deleteMany: {},
          create: parseArray(projects).map((p) => ({
            name: p.name ?? null,
            position: p.position ?? null,
            description: p.description ?? null,
            start_date: p.start_date ?? null,
            end_date: p.end_date ?? null,
          })),
        },
        certificates: {
          deleteMany: {},
          create: parseArray(certificates).map((c) => ({
            name: c.name ?? null,
            time: c.time ?? null,
            place: c.place ?? null,
          })),
        },
        hobbies: {
          deleteMany: {},
          create: parseArray(hobbies).map((h) => ({
            description: h.description ?? null,
          })),
        },
        activities: {
          deleteMany: {},
          create: parseArray(activities).map((a) => ({
            name: a.name ?? null,
            position: a.position ?? null,
            description: a.description ?? null,
            start_date: a.start_date ?? null,
            end_date: a.end_date ?? null,
          })),
        },
        awards: {
          deleteMany: {},
          create: parseArray(awards).map((a) => ({
            name: a.name ?? null,
            time: a.time ?? null,
          })),
        },
        section_orders: {
          deleteMany: {},
          create: parsedSectionOrders.map((s) => ({
            section: s.section ?? null,
            position: s.position,
            column: s.column,
          })),
        },
      },
    });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Cập nhật resume thành công.',
      resume: updatedResume,
    });
  } catch (error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};

// Resume - Function delete a resume
module.exports.deleteResume = async (req, res) => {
  const userId = Number(req.jwtDecoded.userId);
  const resumeId = Number(req.params.resumeId);

  try {
    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
    });

    if (!resume || resume.user_id !== userId) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: 'Bạn không có quyền xoá resume này.',
      });
    }

    if (resume.preview_url) {
      const filePath = resume.preview_url.replace(`${req.protocol}://${req.get('host')}/`, '');
      const absolutePath = path.join(__dirname, '..', filePath);

      if (fs.existsSync(absolutePath)) {
        fs.unlinkSync(absolutePath);
      }
    }

    await prisma.$transaction([
      prisma.summary.delete({ where: { resume_id: resumeId } }),
      prisma.education.deleteMany({ where: { resume_id: resumeId } }),
      prisma.skill.deleteMany({ where: { resume_id: resumeId } }),
      prisma.experience.deleteMany({ where: { resume_id: resumeId } }),
      prisma.project.deleteMany({ where: { resume_id: resumeId } }),
      prisma.certificate.deleteMany({ where: { resume_id: resumeId } }),
      prisma.hobby.deleteMany({ where: { resume_id: resumeId } }),
      prisma.activity.deleteMany({ where: { resume_id: resumeId } }),
      prisma.award.deleteMany({ where: { resume_id: resumeId } }),
      prisma.resumeSectionOrder.deleteMany({ where: { resume_id: resumeId } }),

      prisma.resume.delete({ where: { id: resumeId } }),
    ]);

    return res.status(StatusCodes.OK).json({
      success: true,
      message: 'Xoá resume thành công.',
    });
  } catch (error) {
    console.error(error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: 'Đã xảy ra lỗi máy chủ.',
      error: error.message,
    });
  }
};
