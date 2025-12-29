import Image from 'next/image';
import Link from 'next/link';

const NotFoundAdmin = () => {
  return (
    <section className='w-full h-screen flex items-center justify-center p-[15px] bg-green-308e87'>
      <div className='flex flex-col items-center gap-1 text-center md:gap-2'>
        <Image
          alt='Hình ảnh bạn không phải là admin'
          src={'/images/not-found-admin.png'}
          quality={100}
          priority
          width={1588}
          height={1056}
          className='object-cover w-full lg:w-[545px] h-auto '
        ></Image>
        <h2 className='text-lg font-bold capitalize md:text-xl text-green-308e'>Bạn không phải là quản trị viên</h2>
        <p className='font-medium text-[12px]'>Nên không có quyền truy cập vào trang này</p>
        <Link
          href={'/'}
          className='w-fit capitalize rounded-lg text-[12px] mt-4 font-semibold text-white transition-all bg-green-308e hover:bg-opacity-90 px-3 py-[6px]'
        >
          Trở lại trang chủ
        </Link>
      </div>
    </section>
  );
};

export default NotFoundAdmin;
