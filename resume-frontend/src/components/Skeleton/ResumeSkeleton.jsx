import { Card, CardContent, CardHeader } from '@/components/ui/card';

const ResumeSkeleton = () => {
  return (
    <Card className='relative rounded-lg bg-secondary border border-transparent p-[5px] animate-pulse'>
      <CardHeader className='flex flex-col items-center p-[10px] space-y-2'>
        <div className='w-32 h-4 bg-gray-300 rounded'></div>
        <div className='w-24 h-3 bg-gray-200 rounded'></div>
      </CardHeader>
      <CardContent className='h-[424px] lg:h-[325px] overflow-hidden rounded-lg p-0'>
        <div className='w-full h-full bg-gray-200 rounded-lg'></div>
      </CardContent>
    </Card>
  );
};

export default ResumeSkeleton;
