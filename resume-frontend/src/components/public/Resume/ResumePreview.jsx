import useDimensions from '@/hooks/useDimensions';
import { fonts } from '@/lib/fonts';
import { cn } from '@/lib/utils';
import { useRef } from 'react';

const ResumePreview = ({ resumeData, setResumeData, currntColorHex, contentRef, TemplateComponent }) => {
  const containerRef = useRef(null);
  const { width } = useDimensions(containerRef);

  return (
    <div className='aspect-[210/297] h-fit w-full bg-white text-black' ref={containerRef}>
      <div
        ref={contentRef}
        id='resumePreviewContent'
        className={cn(
          'space-y-6 select-none',
          fonts.find((f) => f.value === resumeData.font)?.className,
          !width && 'invisible',
        )}
        style={{ zoom: (1 / 794) * width }}
      >
        {TemplateComponent ? (
          <TemplateComponent currntColorHex={currntColorHex} resumeData={resumeData} setResumeData={setResumeData} />
        ) : (
          <div className='flex items-center justify-center p-5 font-bold text-gray-500 capitalize'>
            Template không tồn tại
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumePreview;
