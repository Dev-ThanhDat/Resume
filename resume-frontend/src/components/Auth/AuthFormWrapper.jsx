export default function AuthFormWrapper({ title, description, children, footer }) {
  return (
    <div className='bg-white max-w-[450px] w-full p-5 md:p-10 rounded-[10px]'>
      <div className='text-center mb-[25px]'>
        <h2 className='mb-1 text-2xl font-semibold capitalize text-black-2828'>{title}</h2>
        <p className='font-light text-[11px] md:text-sm text-gray-aaa3'>{description}</p>
      </div>

      {children}

      <div className='w-full h-[2px] bg-green-dcee my-5 relative'>
        <span className='absolute px-3 bg-white top-2/4 left-2/4 -translate-x-2/4 -translate-y-2/4'>OR</span>
      </div>

      <div className='flex flex-col items-center justify-center gap-1 text-center md:flex-row md:gap-2'>{footer}</div>
    </div>
  );
}
