'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { memo, useEffect, useState } from 'react';

const ImageUploadField = ({ field, fieldState, label }) => {
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (field.value instanceof File) {
      const objectUrl = URL.createObjectURL(field.value);
      setPreview(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setPreview(null);
  }, [field.value, setPreview]);

  const handleChange = (e) => {
    const file = e.target.files?.[0] || null;
    field.onChange(file);
  };

  const handleRemove = () => {
    field.onChange(null);
    setPreview(null);
  };

  return (
    <div className='space-y-4'>
      <div className='space-y-2'>
        {label && <Label htmlFor={field.name}>{label}</Label>}
        <Input id={field.name} type='file' accept='image/*' onChange={handleChange} />
        {fieldState.error && <p className='text-sm text-red-500'>{fieldState.error.message}</p>}
      </div>

      {preview && (
        <div className='space-y-2'>
          <div className='relative w-full overflow-hidden border rounded-lg aspect-video'>
            <Image src={preview} alt='Preview' fill className='object-cover' />
          </div>
          <Button type='button' variant='destructive' className='w-full' onClick={handleRemove}>
            Remove image
          </Button>
        </div>
      )}
    </div>
  );
};

export default memo(ImageUploadField);
