import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { PaletteIcon } from 'lucide-react';
import { memo } from 'react';
import { CirclePicker } from 'react-color';

const ColorPicker = ({ color, onChange, presetColors }) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='outline' size='icon' className='shrink-0' title='Change resume color'>
          <PaletteIcon className='size-5' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='z-50 p-2 !w-fit'>
        <CirclePicker
          color={color}
          onChange={onChange}
          colors={presetColors}
          circleSize={20}
          circleSpacing={8}
          styles={{
            default: {
              card: {
                width: 'fit-content',
              },
            },
          }}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default memo(ColorPicker);
