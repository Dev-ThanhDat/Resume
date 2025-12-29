import LevelsList from '@/components/Admin/Levels';
import AdminPageLayout from '@/layouts/AdminPageLayout';

const LevelsPage = () => {
  return (
    <AdminPageLayout breadcrumbLabel='Danh sách cấp độ'>
      <LevelsList />
    </AdminPageLayout>
  );
};

export default LevelsPage;
