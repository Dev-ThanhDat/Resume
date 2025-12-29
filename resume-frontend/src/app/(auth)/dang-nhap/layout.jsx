import LayoutAuth from '@/layouts/LayoutAuth';

export default function SignInLayout({ children }) {
  return (
    <>
      <LayoutAuth>{children}</LayoutAuth>
    </>
  );
}
