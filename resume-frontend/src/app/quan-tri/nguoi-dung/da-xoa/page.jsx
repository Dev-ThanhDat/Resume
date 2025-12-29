import DeletedUser from '@/components/Admin/Users/DeletedUser';
import AdminPageLayout from '@/layouts/AdminPageLayout';

const DeletedPage = () => {
  return (
    <AdminPageLayout breadcrumbLabel='Người dùng bị xóa'>
      <DeletedUser />
    </AdminPageLayout>
  );
};

export default DeletedPage;
