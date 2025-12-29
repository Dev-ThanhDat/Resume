import DeletedTemplate from '@/components/Admin/Template/DeletedTemplate';
import AdminPageLayout from '@/layouts/AdminPageLayout';

const DeletedTemplatePage = () => {
  return (
    <AdminPageLayout breadcrumbLabel='Mẫu resume đã xóa'>
      <DeletedTemplate />
    </AdminPageLayout>
  );
};

export default DeletedTemplatePage;
