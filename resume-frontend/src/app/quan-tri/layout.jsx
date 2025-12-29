import ProtectedRouteAdmin from '@/components/ProtectedRoute/ProtectedRouteAdmin';
import LayoutAdmin from '@/layouts/LayoutAdmin';

export default function AdminLayout({ children }) {
  return (
    <ProtectedRouteAdmin>
      <LayoutAdmin>{children}</LayoutAdmin>
    </ProtectedRouteAdmin>
  );
}
