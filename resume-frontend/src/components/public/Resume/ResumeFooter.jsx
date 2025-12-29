import ColorPicker from '@/components/public/Resume/ColorPicker';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { fonts } from '@/lib/fonts';
import { steps } from '@/utils/steps';
import { Component, FileUserIcon, PenLineIcon, Printer } from 'lucide-react';
import { memo } from 'react';

const ResumeFooter = ({
  resumeData,
  setResumeData,
  loadingUpdate,
  presetColors,
  currentStep,
  setCurrentStep,
  showSmResumePreview,
  setShowSmResumePreview,
  onClick,
  isFormValid,
  onPrint,
  templateExists,
}) => {
  const previousStep = steps.find((_, index) => steps[index + 1]?.key === currentStep)?.key;

  const nextStep = steps.find((_, index) => steps[index - 1]?.key === currentStep)?.key;

  return (
    <footer className='z-10 w-full p-[10px] bg-white border-t'>
      {templateExists && (
        <div className='flex justify-between gap-2 mx-auto md:gap-3 max-w-7xl'>
          <div className='flex items-center gap-2 md:gap-3'>
            <Button
              variant='secondary'
              onClick={previousStep ? () => setCurrentStep(previousStep) : undefined}
              disabled={!previousStep}
              className='text-[10px] md:text-[14px]'
            >
              Quay lại
            </Button>
            <Button
              variant='resume'
              className='text-[10px] md:text-[14px]'
              onClick={nextStep ? () => setCurrentStep(nextStep) : undefined}
              disabled={!nextStep}
            >
              Tiếp
            </Button>
          </div>

          <Button
            variant='outline'
            size='icon'
            onClick={() => setShowSmResumePreview(!showSmResumePreview)}
            className='md:hidden shrink-0'
            title={showSmResumePreview ? 'Show input form' : 'Show resume preview'}
          >
            {showSmResumePreview ? <PenLineIcon /> : <FileUserIcon />}
          </Button>

          <div className='flex items-center gap-3'>
            {templateExists && (
              <DropdownMenu>
                <TooltipProvider delayDuration={100}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <DropdownMenuTrigger asChild>
                        <Button size='icon' variant='outline'>
                          <Component size={15} />
                        </Button>
                      </DropdownMenuTrigger>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Lựa chọn</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <DropdownMenuContent align='end' className='p-4 space-y-4 w-44'>
                  <Select
                    value={resumeData.font || 'inter'}
                    onValueChange={(value) => setResumeData((prev) => ({ ...prev, font: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {fonts.map((f) => (
                          <SelectItem key={f.value} value={f.value}>
                            {f.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <Select
                    value={resumeData.language || 'vi'}
                    onValueChange={(value) => setResumeData((prev) => ({ ...prev, language: value }))}
                  >
                    <SelectTrigger className=''>
                      <SelectValue placeholder='Chọn ngôn ngữ' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value='vi'>Tiếng Việt</SelectItem>
                        <SelectItem value='en'>Tiếng Anh</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>

                  <div className='flex items-start gap-3'>
                    <ColorPicker
                      color={resumeData.color_hex || (presetColors?.[0] ?? '#000000')}
                      onChange={(color) => setResumeData({ ...resumeData, color_hex: color.hex })}
                      presetColors={presetColors}
                    />

                    <TooltipProvider delayDuration={100}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button onClick={() => onPrint()} variant='outline' size='icon'>
                            <Printer size={15} />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Xuất resume</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            <Button
              disabled={loadingUpdate || !isFormValid}
              onClick={() => onClick()}
              variant='alertOk'
              className='text-[10px] md:text-[14px]'
            >
              {loadingUpdate ? (
                <div className='w-[20px] h-[20px] border-2 border-white rounded-full animate-spin border-t-transparent' />
              ) : (
                'Lưu'
              )}
            </Button>
          </div>
        </div>
      )}
    </footer>
  );
};

export default memo(ResumeFooter);
