'use client';

import { Button } from '@/components/ui/button';
import { FormControl } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { useState } from 'react';

export default function PasswordField({ field, placeholder = 'Nhập mật khẩu...' }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className='relative'>
      <FormControl>
        <Input type={showPassword ? 'text' : 'password'} placeholder={placeholder} {...field} className='pr-10' />
      </FormControl>
      <Button
        type='button'
        variant='ghost'
        size='sm'
        className='absolute top-0 right-0 h-full px-3 py-2 hover:bg-transparent'
        onClick={() => setShowPassword((prev) => !prev)}
      >
        {showPassword ? (
          <EyeIcon className='w-4 h-4' aria-hidden='true' />
        ) : (
          <EyeOffIcon className='w-4 h-4' aria-hidden='true' />
        )}
        <span className='sr-only'>{showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}</span>
      </Button>
    </div>
  );
}
