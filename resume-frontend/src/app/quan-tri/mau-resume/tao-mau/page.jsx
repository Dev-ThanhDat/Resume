import CreateTemplate from '@/components/Admin/Template/CreateTemplate';
import AdminPageLayout from '@/layouts/AdminPageLayout';

const CreateTemplatePage = () => {
  return (
    <AdminPageLayout breadcrumbLabel='Tạo mẫu resume'>
      <CreateTemplate />
    </AdminPageLayout>
  );
};

export default CreateTemplatePage;
