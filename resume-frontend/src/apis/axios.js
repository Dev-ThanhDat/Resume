import instance from '@/configs/instance-axios';

// Auth
export const signUp = (username, phone, email, password) => {
  return instance.post('/api/auth/sign-up', { username, phone, email, password });
};

export const signIn = (email, password) => {
  return instance.post('/api/auth/sign-in', { email, password });
};

export const logOut = () => {
  return instance.delete('/api/auth/logout');
};

export const resetPassword = (oldPassword, newPassword, confirmPassword) => {
  return instance.put('/api/auth/reset-password', { oldPassword, newPassword, confirmPassword });
};

export const forgotPassword = (email, phone, new_password) => {
  return instance.put('/api/auth/forgot-password', { email, phone, new_password });
};

export const handleLogOut = async () => {
  localStorage.removeItem('msrAccessToken');
  return await instance.delete('/api/auth/logout');
};

export const handleRefreshToken = async () => {
  return await instance.put('/api/auth/refresh-token');
};

// User
export const createUser = (username, phone, email, password, role) => {
  return instance.post('/api/user/create-account', { username, phone, email, password, role });
};

export const getDetailUser = () => {
  return instance.get('/api/user/profile');
};

export const getManyUsers = (query) => {
  return instance.get('/api/user/get-many', { params: query });
};

export const getCollaboratorsUser = () => {
  return instance.get('/api/user/get-collaborators');
};

export const blockUser = (userId) => {
  return instance.patch(`/api/user/block/${userId}`);
};

export const softDeleteUser = (userId) => {
  return instance.patch(`/api/user/soft-delete/${userId}`);
};

export const permanentlyDeleteUser = (userId) => {
  return instance.delete(`/api/user/permanently-delete/${userId}`);
};

export const updateUser = (data) => {
  return instance.patch(`/api/user/update`, data);
};

// Category
export const getAllCategoryByAdmin = (query) => {
  return instance.get('/api/category/all-admin', { params: query });
};

export const getAllCategoryByUser = (query) => {
  return instance.get('/api/category/all-user', { params: query });
};

export const createCategory = (name) => {
  return instance.post('/api/category/create', { name });
};

export const updateCategory = (categoryId, data) => {
  return instance.put(`/api/category/update/${categoryId}`, data);
};

export const deleteCategory = (categoryId) => {
  return instance.delete(`/api/category/delete/${categoryId}`);
};

// Level
export const getAllLevelByAdmin = (query) => {
  return instance.get('/api/level/all-admin', { params: query });
};

export const getAllLevelByUser = (query) => {
  return instance.get('/api/level/all-user', { params: query });
};

export const createlevel = (name) => {
  return instance.post('/api/level/create', { name });
};

export const updateLevel = (levelId, data) => {
  return instance.put(`/api/level/update/${levelId}`, data);
};

export const deleteLevel = (levelId) => {
  return instance.delete(`/api/level/delete/${levelId}`);
};

// Point
export const getTransactionHistoryPointByAdmin = (query) => {
  return instance.get('/api/point/all-admin', { params: query });
};

export const givePointToUser = (email, phone, point, note) => {
  return instance.patch(`/api/point/give/${email}`, { phone, point, note });
};

// Template
export const createTemplate = (data) => {
  return instance.post('/api/template/create', data);
};

export const getAllTemplateByAdmin = (query) => {
  return instance.get('/api/template/all-admin', { params: query });
};

export const getAllTemplateByUser = (query) => {
  return instance.get('/api/template/all-user', { params: query });
};

export const getTemplateById = (templateId) => {
  return instance.get(`/api/template/by-id/${templateId}`);
};

export const getTemplateBySlug = (slug, userId) => {
  return instance.get(`/api/template/by-slug/${slug}`, {
    params: userId ? { userId } : {},
  });
};

export const blockTemplate = (templateId) => {
  return instance.patch(`/api/template/block/${templateId}`);
};

export const softDeleteTemplate = (templateId) => {
  return instance.patch(`/api/template/soft-delete/${templateId}`);
};

export const permanentlyDeleteTemplate = (templateId) => {
  return instance.delete(`/api/template/delete/${templateId}`);
};

export const setIsFreeTemplate = (templateId) => {
  return instance.patch(`/api/template/free/${templateId}`);
};

export const updateTemplate = (templateId, data) => {
  return instance.put(`/api/template/update/${templateId}`, data);
};

// Resume
export const getResumeById = (resumeId) => {
  return instance.get(`/api/resume/by/${resumeId}`);
};

export const getResumeByUser = (query) => {
  return instance.get(`/api/resume/all`, { params: query });
};

export const createResume = (data) => {
  return instance.post('/api/resume/create', data);
};

export const updateTitleResume = (resumeId, title) => {
  return instance.patch(`/api/resume/update-title/${resumeId}`, { title });
};

export const updateResumeData = (resumeId, data) => {
  return instance.put(`/api/resume/update/${resumeId}`, data);
};

// Payment
export const createPaymentTemplate = (data) => {
  return instance.post(`/api/payment/create/`, data);
};
