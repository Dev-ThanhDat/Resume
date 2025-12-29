'use client';

import LoadingPage from '@/components/Loading';
import NotFoundAdmin from '@/components/NotFound/NotFoundAdmin';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

const ProtectedRouteAdmin = ({ children }) => {
  const { userData } = useSelector((state) => state.userInfo);
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userData) {
      router.replace('/dang-nhap');
    } else {
      setLoading(false);
    }
  }, [userData, router]);

  if (loading) return <LoadingPage />;

  if (!userData) return null;

  if (userData?.role !== 'admin') {
    return <NotFoundAdmin />;
  }

  return children;
};

export default ProtectedRouteAdmin;
