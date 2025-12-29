import ProtectedRouteUser from '@/components/ProtectedRoute/ProtectedRouteUser';

export default function ResumeLayout({ children }) {
  return <ProtectedRouteUser>{children}</ProtectedRouteUser>;
}
