import LayoutAuth from '@/layouts/LayoutAuth';

export default function SignUpLayout({ children }) {
  return (
    <>
      <LayoutAuth>{children}</LayoutAuth>
    </>
  );
}
