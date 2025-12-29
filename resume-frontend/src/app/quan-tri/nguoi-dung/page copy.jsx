import UserLists from '@/components/Admin/Users/UserLists';
import AdminPageLayout from '@/layouts/AdminPageLayout';

const Users = () => {
  return (
    <AdminPageLayout breadcrumbLabel='Danh sách người dùng'>
      <UserLists />
    </AdminPageLayout>
  );
};

export default Users;
