import Image from 'next/image';
import Link from 'next/link';

const notFoundPage = () => {
  return (
    <section className='w-full h-screen flex items-center justify-center p-[15px] bg-green-308e87'>
      <div className='flex flex-col items-center gap-1 text-center md:gap-2'>
        <Image
          alt='Hình ảnh bạn không phải là admin'
          src={'/images/not-found-user.png'}
          quality={100}
          priority
          width={1680}
          height={1394}
          className='max-w-[455px] w-full h-auto object-cover'
        ></Image>
        <h2 className='text-lg font-bold capitalize md:text-xl text-green-308e'>Xin lỗi, Không tìm thấy</h2>
        <p className='font-medium text-[12px]'>Chúng tôi không thể tìm thấy trang mà bạn đang tìm kiếm</p>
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

export default notFoundPage;
