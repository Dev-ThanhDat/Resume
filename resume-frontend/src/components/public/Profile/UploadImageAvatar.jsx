import { CloudUpload, X } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';

const UploadImageAvatar = ({ field, error }) => {
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (!field.value) {
      setPreviewUrl(null);
      return;
    }

    if (field.value instanceof File) {
      const url = URL.createObjectURL(field.value);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }

    if (typeof field.value === 'string') {
      if (field.value.startsWith('http')) {
        setPreviewUrl(field.value);
      } else {
        setPreviewUrl(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/uploads/${field.value}`);
      }
    }
  }, [field.value]);

  return (
    <div className='flex flex-col items-center'>
      <div
        className={`relative w-[120px] h-[120px] rounded-full border-2 border-dashed flex items-center justify-center 
        overflow-hidden transition-all cursor-pointer group
      ${error ? 'border-red-500 bg-red-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'}`}
        onClick={() => document.getElementById('fileInput')?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const file = e.dataTransfer.files?.[0];
          if (file) field.onChange(file);
        }}
      >
        <input
          id='fileInput'
          type='file'
          accept='image/*'
          className='hidden'
          onChange={(e) => {
            const file = e.target.files?.[0] || null;
            field.onChange(file);
            e.target.value = '';
          }}
        />

        {!previewUrl ? (
          <div className='flex flex-col items-center justify-center text-gray-500'>
            <CloudUpload className='text-green-308e' size={28} />
            <p className='text-[10px] text-gray-400 text-center mt-1'>(Hỗ trợ: JPG, PNG, GIF, WEBP - tối đa 2MB)</p>
          </div>
        ) : (
          <div className='relative w-full h-full'>
            <Image
              src={previewUrl}
              alt='Preview'
              width={120}
              height={120}
              className='object-cover w-full h-full rounded-full'
            />
            <button
              type='button'
              className='absolute p-1 text-xs text-white transition-all bg-red-500 rounded-full right-5 bottom-3 hover:opacity-85'
              onClick={(e) => {
                e.stopPropagation();
                field.onChange(null);
              }}
            >
              <X size={15} />
            </button>
          </div>
        )}
      </div>

      {error && <p className='mt-2 text-[10px] text-red-500 font-medium'>{error.message}</p>}
    </div>
  );
};

export default UploadImageAvatar;
