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
import { Drawer, DrawerContent, DrawerTrigger } from '@/components/ui/drawer';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { memo, useCallback, useMemo, useState } from 'react';

const TooltipActionUser = ({
  onClick,
  isActive,
  activeIcon: ActiveIcon,
  inactiveIcon: InactiveIcon,
  activeLabel,
  inactiveLabel,
  activeColor,
  hoverActiveColor,
  showDrawer,
  drawerContent,
  confirmTitle = 'Xác nhận hành động',
  confirmDescription = 'Bạn có chắc chắn muốn thực hiện hành động này?',
}) => {
  const [open, setOpen] = useState(false);

  const handleConfirm = useCallback(() => {
    onClick?.();
    setOpen(false);
  }, [onClick]);

  const { Icon, label } = useMemo(
    () => ({
      Icon: isActive ? ActiveIcon : InactiveIcon,
      label: isActive ? activeLabel : inactiveLabel,
    }),
    [isActive, ActiveIcon, InactiveIcon, activeLabel, inactiveLabel],
  );

  if (showDrawer) {
    return (
      <Drawer>
        <Tooltip>
          <TooltipTrigger asChild>
            <DrawerTrigger asChild>
              <Button
                variant='secondary'
                size='iconEdit'
                className='transition-all text-orange-f265 hover:bg-orange-f265 hover:text-white'
              >
                <ActiveIcon />
              </Button>
            </DrawerTrigger>
          </TooltipTrigger>
          <TooltipContent>
            <p>{activeLabel}</p>
          </TooltipContent>
        </Tooltip>
        <DrawerContent>{drawerContent}</DrawerContent>
      </Drawer>
    );
  }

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
        <TooltipContent className='text-[10px] capitalize'>
          <p>{label}</p>
        </TooltipContent>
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

export default memo(TooltipActionUser);
