import Header from '@/components/Header';

const LayoutPublic = ({ children }) => {
  return (
    <>
      <Header />
      <div className='mt-[71px] '> {children}</div>
    </>
  );
};

export default LayoutPublic;
