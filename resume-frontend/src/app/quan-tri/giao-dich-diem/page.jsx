import PointsList from '@/components/Admin/Points';
import AdminPageLayout from '@/layouts/AdminPageLayout';

const PointPage = () => {
  return (
    <AdminPageLayout breadcrumbLabel='Giao dịch điểm'>
      <PointsList />
    </AdminPageLayout>
  );
};

export default PointPage;
