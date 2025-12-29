export const formatCurrencyVND = (value, withSymbol = true) => {
  if (typeof value !== 'number') return '';

  const formatted = new Intl.NumberFormat('vi-VN', {
    style: 'decimal',
    minimumFractionDigits: 0,
  }).format(value);

  return withSymbol ? `${formatted} VND` : formatted;
};
