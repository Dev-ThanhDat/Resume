import { CloudUpload, FolderX } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';

const UploadImageField = ({ field, error }) => {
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
      setPreviewUrl(field.value);
    }
  }, [field.value]);

  return (
    <div
      className={`border-2 border-dashed rounded-lg p-5 flex flex-col items-center justify-center cursor-pointer
        ${error ? 'border-red-500 bg-red-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'}`}
      onClick={() => document.getElementById('fileInput').click()}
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
        <div className='flex flex-col items-center text-gray-500'>
          <CloudUpload className='text-green-308e' size={50} />
          <p className='text-sm'>Kéo thả hoặc click để tải ảnh lên</p>
          <p className='text-xs text-gray-400'>(Hỗ trợ: JPG, PNG, GIF, WEBP - tối đa 2MB)</p>
        </div>
      ) : (
        <div className='relative w-full'>
          <Image src={previewUrl} alt='Preview' width={1240} height={1755} className='object-cover rounded-lg' />
          <button
            type='button'
            className='absolute px-2 py-1 text-xs text-white transition-all bg-red-500 rounded hover:opacity-85 top-2 right-2'
            onClick={(e) => {
              e.stopPropagation();
              field.onChange(null);
            }}
          >
            <FolderX size={15} />
          </button>
        </div>
      )}

      {error && <p className='mt-2 text-sm text-red-500 !text-[12px]'>{error.message}</p>}
    </div>
  );
};

export default UploadImageField;
