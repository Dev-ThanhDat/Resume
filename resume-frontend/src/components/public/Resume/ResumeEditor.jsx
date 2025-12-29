'use client';

import ResumeBreadcrumbs from '@/components/public/Resume/ResumeBreadcrumbs';
import ResumeFooter from '@/components/public/Resume/ResumeFooter';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { steps } from '@/utils/steps';
import { ArrowBigLeftDash, SquarePen } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useReactToPrint } from 'react-to-print';

import { updateResumeData } from '@/apis/axios';
import { toastSuccess } from '@/hooks/useToast';
import useUnloadWarning from '@/hooks/useUnloadWarning';
import { cn } from '@/lib/utils';
import { getDetailResumeById, updateNewTitleResume } from '@/redux/actions/resumeAction';
import { resumeTemplatesCategories } from '@/templates';
import { mapToResumeValues } from '@/utils/mapToResumeValues';

const ResumePreview = dynamic(() => import('@/components/public/Resume/ResumePreview'), {
  ssr: false,
  loading: () => (
    <div className='flex items-center justify-center w-full h-full text-gray-500 bg-gray-100 animate-pulse'>
      Đang tải bản xem trước...
    </div>
  ),
});

const RenameDialog = ({ open, onOpenChange, title, setTitle, onSave }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogTrigger asChild>
      <div className='flex items-center justify-center gap-1 group'>
        <h1 className='text-2xl font-bold cursor-pointer group-hover:underline'>{title || 'Chưa có tiêu đề'}</h1>
        <SquarePen size={15} className='text-gray-600 cursor-pointer group-hover:text-red-500' />
      </div>
    </DialogTrigger>
    <DialogContent className='sm:max-w-md'>
      <DialogHeader>
        <DialogTitle>Đổi tên Resume</DialogTitle>
      </DialogHeader>
      <div className='mt-4'>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder='Nhập tiêu đề mới' />
      </div>
      <DialogFooter className='mt-4'>
        <Button variant='alertCancel' onClick={() => onOpenChange(false)}>
          Hủy
        </Button>
        <Button variant='alertOk' onClick={onSave}>
          Lưu
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

const ResumeEditor = ({ resumeId, initialData }) => {
  useUnloadWarning();

  const dispatch = useDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { resumeDataById, loadingDataById } = useSelector((state) => state.resume);

  const [resumeData, setResumeData] = useState(initialData ? mapToResumeValues(initialData) : {});
  const [loadingUpdate, setLoadingUpdate] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [title, setTitle] = useState(initialData?.title || '');
  const [showSmResumePreview, setShowSmResumePreview] = useState(false);
  const [isFormValid, setIsFormValid] = useState(true);

  const contentRef = useRef(null);

  const reactToPrintFn = useReactToPrint({
    contentRef,
    documentTitle: resumeData.title ? `${resumeData.title}-maxresume.pdf` : 'resume.pdf',
  });

  useEffect(() => {
    if (resumeId && !initialData) {
      dispatch(getDetailResumeById(resumeId));
    }
  }, [resumeId, dispatch, initialData]);

  useEffect(() => {
    if (resumeDataById?.resume) {
      const { resume } = resumeDataById;
      setResumeData(mapToResumeValues(resume));
      setTitle(resume.title || '');
    }
  }, [resumeDataById]);

  const currentStep = searchParams.get('step') || steps[0].key;
  const FormComponent = useMemo(() => steps.find((s) => s.key === currentStep)?.component || null, [currentStep]);

  const setStep = useCallback(
    (key) => {
      const newSearchParams = new URLSearchParams(searchParams);
      newSearchParams.set('step', key);
      window.history.pushState(null, '', `?${newSearchParams.toString()}`);
    },
    [searchParams],
  );

  const handleSaveTitle = useCallback(() => {
    if (!title.trim()) return;
    dispatch(updateNewTitleResume({ resumeId, title }));
    setOpenDialog(false);
  }, [title, dispatch, resumeId]);

  const currentTemplate = useMemo(() => {
    if (!resumeData?.template_code) return null;
    return (
      resumeTemplatesCategories.flatMap((cat) => cat.templates).find((t) => t.id === resumeData.template_code) || null
    );
  }, [resumeData?.template_code]);

  const TemplateComponent = currentTemplate?.component;
  const currntColorHex = currentTemplate?.colors?.[0];

  const handleUpdateResume = useCallback(async () => {
    if (!resumeId) return;
    setLoadingUpdate(true);

    const formData = new FormData();
    Object.entries(resumeData).forEach(([key, value]) => {
      if (key === 'avatar_url' && value instanceof File) {
        formData.append(key, value);
      } else if (Array.isArray(value)) {
        formData.append(key, JSON.stringify(value));
      } else if (value != null) {
        formData.append(key, value);
      }
    });

    const response = await updateResumeData(resumeId, formData);

    if (response.success) {
      toastSuccess(response.message);
      dispatch(getDetailResumeById(resumeId));
      router.push('/quan-ly-resume');
    }
    setLoadingUpdate(false);
  }, [resumeId, resumeData, dispatch, router]);

  if (loadingDataById && !resumeDataById?.resume && !initialData) {
    return (
      <div className='flex flex-col h-screen'>
        <div className='w-full h-20 bg-gray-200 rounded animate-pulse'></div>
        <div className='flex flex-col gap-5 mt-2 md:flex-row grow'>
          <div className='w-full h-full bg-gray-200 md:block md:w-1/2'></div>
          <div className='w-full h-full bg-gray-200 md:block md:w-1/2'></div>
        </div>
      </div>
    );
  }

  return (
    <section className='flex flex-col h-screen'>
      <header className='z-10 flex flex-col-reverse items-center justify-between gap-1 px-3 py-3 text-center bg-white border-b md:flex-row'>
        <Link
          href={'/quan-ly-resume'}
          className='flex items-center gap-1 transition-all text-green-308e hover:text-orange-f265 hover:underline'
        >
          <ArrowBigLeftDash size={15} /> Quay lại
        </Link>

        {TemplateComponent ? (
          <div>
            <RenameDialog
              open={openDialog}
              onOpenChange={setOpenDialog}
              title={title}
              setTitle={setTitle}
              onSave={handleSaveTitle}
            />
            <p className='text-[12px] md:text-sm text-muted-foreground'>
              Thực hiện theo các bước dưới đây để tạo resume của bạn.
            </p>
          </div>
        ) : (
          <p className='font-bold uppercase'>Template không tồn tại</p>
        )}

        <div />
      </header>

      <main className='relative grow'>
        <div className='absolute inset-0 flex w-full'>
          <div
            className={cn(
              'w-full space-y-6 px-[15px] pb-[15px] overflow-y-auto md:block md:w-1/2',
              showSmResumePreview && 'hidden',
            )}
          >
            {TemplateComponent && (
              <>
                <ResumeBreadcrumbs currentStep={currentStep} setCurrentStep={setStep} />
                {FormComponent && !showSmResumePreview && (
                  <FormComponent
                    resumeData={resumeData}
                    setResumeData={setResumeData}
                    setIsFormValid={setIsFormValid}
                    currentTemplate={currentTemplate}
                  />
                )}
              </>
            )}
          </div>

          <div className='grow md:border-r' />

          <div className={cn('group hidden w-full md:flex md:w-1/2', showSmResumePreview && 'flex')}>
            <div className='flex justify-center w-full p-5 text-[13px] overflow-y-auto bg-secondary'>
              {TemplateComponent && (showSmResumePreview || typeof window !== 'undefined') ? (
                <ResumePreview
                  currntColorHex={currntColorHex}
                  TemplateComponent={TemplateComponent}
                  resumeData={resumeData}
                  contentRef={contentRef}
                  setResumeData={setResumeData}
                />
              ) : (
                <div className='flex items-center justify-center p-5 font-bold text-gray-500 capitalize'>
                  Template không tồn tại
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <ResumeFooter
        resumeData={resumeData}
        setResumeData={setResumeData}
        currentStep={currentStep}
        setCurrentStep={setStep}
        loadingUpdate={loadingUpdate}
        presetColors={currentTemplate?.colors}
        showSmResumePreview={showSmResumePreview}
        setShowSmResumePreview={setShowSmResumePreview}
        onClick={handleUpdateResume}
        onPrint={reactToPrintFn}
        isFormValid={isFormValid}
        templateExists={!!TemplateComponent}
      />
    </section>
  );
};

export default memo(ResumeEditor);
