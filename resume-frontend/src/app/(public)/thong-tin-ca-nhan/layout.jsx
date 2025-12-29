import ProtectedRouteUser from '@/components/ProtectedRoute/ProtectedRouteUser';

export default function ProfileLayout({ children }) {
  return <ProtectedRouteUser>{children}</ProtectedRouteUser>;
}
