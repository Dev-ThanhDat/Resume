import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center outline-none capitalize gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 ',
  {
    variants: {
      variant: {
        default: 'bg-slate-900 text-slate-50 shadow hover:bg-slate-900/90 ',
        destructive: 'bg-red-500 text-slate-50 shadow-sm hover:bg-red-500/90 ',
        outline: 'border border-slate-200 bg-white shadow-sm hover:bg-slate-100 hover:text-slate-900 ',
        secondary:
          'bg-slate-100 text-slate-900 shadow-sm hover:bg-slate-100/80 dark:bg-slate-800 dark:text-slate-50 dark:hover:bg-slate-800/80',
        ghost: 'hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-50',
        link: 'text-slate-900 underline-offset-4 hover:underline dark:text-slate-50',
        auth: 'bg-green-308e w-full text-white text-[13px] hover:bg-opacity-90 transition-all capitalize font-sembibold',
        alertCancel: 'text-orange-f265 text-[12px] capitalize',
        alertOk: 'bg-green-308e text-white hover:bg-opacity-90 transition-all text-[12px] capitalize',
        unFilter:
          'transition-all text-[12px] bg-white text-orange-f265 border border-orange-f265 hover:bg-orange-f265 hover:text-white capitalize',
        paginate: 'text-black-2828 text-[12px] capitalize',
        resume: 'bg-orange-f265  flex items-center hover:bg-orange-f265 text-white hover:bg-opacity-90 transition-all',
      },
      size: {
        default: 'h-8 px-4 py-2 text-[12px]',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-8',
        icon: 'h-9 w-9',
        iconEdit: 'h-7 w-7',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
});
Button.displayName = 'Button';

export { Button, buttonVariants };
