// Helper để thêm sort vào mảng orderBy
module.exports.handleSort = (field, value) => {
  return value === 'asc' || value === 'desc' ? [{ [field]: value }] : null;
};
