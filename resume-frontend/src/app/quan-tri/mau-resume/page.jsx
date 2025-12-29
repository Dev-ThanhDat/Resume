import TemplateList from '@/components/Admin/Template/TemplateList';
import AdminPageLayout from '@/layouts/AdminPageLayout';

const TemplatePage = () => {
  return (
    <AdminPageLayout breadcrumbLabel='Danh sách mẫu resume'>
      <TemplateList />
    </AdminPageLayout>
  );
};

export default TemplatePage;
