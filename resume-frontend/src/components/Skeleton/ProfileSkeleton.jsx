const ProfileSkeleton = () => {
  return (
    <div>
      <h2 className='py-5 text-2xl font-semibold capitalize text-black-2828'>Thông tin Cá nhân</h2>

      <div className='overflow-hidden bg-white rounded-xl animate-pulse'>
        <div className='relative'>
          <div className='w-full max-h-[270px] h-[200px] bg-gray-200'></div>
          <div className='p-[2px] w-fit absolute bottom-0 left-2/4 -translate-x-2/4 border rounded-full bg-user'>
            <div className='w-[120px] h-[120px] rounded-full bg-gray-300'></div>
          </div>
        </div>

        <div className='grid items-center grid-cols-3 gap-5 px-5 mt-5'>
          <div className='space-y-3'>
            <div className='h-3 bg-gray-200 rounded w-28'></div>
            <div className='w-20 h-3 bg-gray-200 rounded'></div>
          </div>
          <div className='flex flex-col items-center space-y-2'>
            <div className='w-32 h-5 bg-gray-200 rounded'></div>
            <div className='w-16 h-3 bg-gray-200 rounded'></div>
          </div>
          <div className='space-y-3'>
            <div className='h-3 ml-auto bg-gray-200 rounded w-28'></div>
            <div className='w-20 h-3 ml-auto bg-gray-200 rounded'></div>
          </div>
        </div>

        <div className='flex items-center justify-center py-5 mt-5 border-t'>
          <div className='flex flex-col items-center space-y-2'>
            <div className='w-20 h-3 bg-gray-200 rounded'></div>
            <div className='w-12 h-6 bg-gray-200 rounded'></div>
          </div>
        </div>

        <div className='flex items-center py-5 mx-auto border-t w-fit'>
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className='px-5 flex items-center flex-col space-y-2 [&:not(:last-child)]:border-r'>
              <div className='w-6 h-4 bg-gray-200 rounded'></div>
              <div className='w-16 h-3 bg-gray-200 rounded'></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProfileSkeleton;
