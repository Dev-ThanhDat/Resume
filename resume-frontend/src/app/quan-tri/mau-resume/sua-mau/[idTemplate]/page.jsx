import EditTemplate from '@/components/Admin/Template/EditTemplate';
import AdminPageLayout from '@/layouts/AdminPageLayout';

const EditTemplatePage = ({ params }) => {
  const { idTemplate } = params;

  return (
    <AdminPageLayout breadcrumbLabel='Sửa mẫu resume'>
      <EditTemplate templateId={idTemplate} />
    </AdminPageLayout>
  );
};

export default EditTemplatePage;
