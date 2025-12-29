import { memo, useMemo } from 'react';

const RoleUser = ({ role, className = '' }) => {
  const { label, bgColor } = useMemo(() => {
    switch (role) {
      case 'user':
        return {
          label: 'Người dùng',
          bgColor: 'bg-green-308e/80',
        };
      case 'admin':
        return {
          label: 'Quản trị viên',
          bgColor: 'bg-orange-f265/80',
        };
      case 'collaborator':
        return {
          label: 'Cộng tác viên',
          bgColor: 'bg-blue-500/80',
        };
      default:
        return { label: 'Không xác định', bgColor: 'bg-gray-400/80' };
    }
  }, [role]);

  return (
    <p
      className={`px-2 py-[2px] mx-auto mt-2 shrink-0 text-[10px] text-center text-white rounded-tr-lg rounded-bl-lg w-fit capitalize font-bold ${bgColor} ${className}`}
    >
      {label}
    </p>
  );
};

export default memo(RoleUser);
