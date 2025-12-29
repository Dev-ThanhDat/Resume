import BadgeSkeleton from '@/components/Skeleton/BadgeSkeleton';

const DetailTemplateSkeleton = () => {
  return (
    <div className='animate-pulse'>
      <div className='w-24 h-4 mb-3 bg-gray-200 rounded'></div>

      <div className='w-2/3 mb-5 bg-gray-200 rounded h-7'></div>

      <div className='flex flex-col gap-5 md:flex-row'>
        <div className='md:max-w-[336px] w-full bg-white p-[15px] rounded-lg flex flex-col gap-4'>
          <div className='w-24 h-6 mx-auto bg-gray-200 rounded-full'></div>

          <div className='flex justify-around py-5 border-b'>
            <div className='flex flex-col items-center gap-1'>
              <div className='w-8 h-4 bg-gray-200 rounded'></div>
              <div className='w-12 h-3 bg-gray-200 rounded'></div>
            </div>
            <div className='flex flex-col items-center gap-1'>
              <div className='w-8 h-4 bg-gray-200 rounded'></div>
              <div className='w-12 h-3 bg-gray-200 rounded'></div>
            </div>
            <div className='flex flex-col items-center gap-1'>
              <div className='w-8 h-4 bg-gray-200 rounded'></div>
              <div className='w-12 h-3 bg-gray-200 rounded'></div>
            </div>
          </div>

          <div className='flex justify-center gap-2 mt-2'>
            <BadgeSkeleton />
            <BadgeSkeleton />
          </div>

          <div className='flex flex-col gap-3 mt-3'>
            <div className='w-full h-10 bg-gray-200 rounded-lg'></div>
            <div className='w-full h-10 bg-gray-200 rounded-lg'></div>
          </div>
        </div>

        <div className='flex-1 p-5 bg-white rounded-xl'>
          <div className='w-full h-[500px] bg-gray-200 rounded-lg'></div>
        </div>
      </div>
    </div>
  );
};

export default DetailTemplateSkeleton;
