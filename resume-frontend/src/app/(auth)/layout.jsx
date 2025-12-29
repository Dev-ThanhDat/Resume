import LayoutPublic from '@/layouts/LayoutPublic';

export default function AuthLayoutPage({ children }) {
  return (
    <>
      <LayoutPublic>{children}</LayoutPublic>
    </>
  );
}
