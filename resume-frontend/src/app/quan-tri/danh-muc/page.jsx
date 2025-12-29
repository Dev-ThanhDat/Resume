import CategoriesList from '@/components/Admin/Categories';
import AdminPageLayout from '@/layouts/AdminPageLayout';

const CategoriesPage = () => {
  return (
    <AdminPageLayout breadcrumbLabel='Danh sách danh mục'>
      <CategoriesList />
    </AdminPageLayout>
  );
};

export default CategoriesPage;
