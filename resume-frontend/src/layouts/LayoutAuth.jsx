const LayoutAuth = ({ children }) => {
  return (
    <section className='w-full  h-[calc(100vh-71px)] flex items-center justify-center p-[15px] bg-[url("/images/auth-bg.jpg")] bg-cover bg-center bg-no-repeat'>
      {children}
    </section>
  );
};

export default LayoutAuth;
