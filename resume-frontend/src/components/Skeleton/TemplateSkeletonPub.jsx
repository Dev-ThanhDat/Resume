const TemplateSkeletonPub = () => {
  return (
    <div className='bg-white mt-[120px] p-5 rounded-xl animate-pulse'>
      <div className='mt-[-140px] rounded-xl relative bg-gray-200 h-[300px] w-full' />

      <div className='mt-5'>
        <div className='w-3/4 h-5 mb-3 bg-gray-200 rounded'></div>

        <div className='flex gap-2 mb-3'>
          <div className='w-16 h-6 bg-gray-200 rounded-full'></div>
          <div className='w-20 h-6 bg-gray-200 rounded-full'></div>
        </div>

        <div className='w-20 h-6 ml-auto bg-gray-200 rounded-full'></div>
      </div>
    </div>
  );
};

export default TemplateSkeletonPub;
