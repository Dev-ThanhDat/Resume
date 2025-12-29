import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { memo, useState } from 'react';

const TooltipActionTemplate = ({
  onClick,
  isActive,
  activeIcon: ActiveIcon,
  inactiveIcon: InactiveIcon,
  activeLabel,
  inactiveLabel,
  activeColor,
  hoverActiveColor,
  confirmTitle = 'Xác nhận hành động',
  confirmDescription = 'Bạn có chắc chắn muốn thực hiện hành động này?',
}) => {
  const [open, setOpen] = useState(false);

  const Icon = isActive ? ActiveIcon : InactiveIcon;
  const label = isActive ? activeLabel : inactiveLabel;

  const handleConfirm = () => {
    if (onClick) onClick();
    setOpen(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <Button variant='secondary' size='iconEdit' className={`transition-all ${activeColor} ${hoverActiveColor}`}>
              <Icon />
            </Button>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent className='text-[10px] capitalize'>{label}</TooltipContent>
      </Tooltip>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{confirmTitle}</AlertDialogTitle>
          <AlertDialogDescription>{confirmDescription}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Hủy</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm}>Xác nhận</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default memo(TooltipActionTemplate);
