'use client';

import { getResumeByUser } from '@/apis/axios';
import CustomPagination from '@/components/CustomPagination';
import Header from '@/components/Header';
import ResumePreview from '@/components/public/Resume/ResumePreview';
import ResumeSkeleton from '@/components/Skeleton/ResumeSkeleton';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { resumeTemplatesCategories } from '@/templates';
import { Pencil } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const ResumesPage = () => {
  const [page, setPage] = useState(1);
  const [resumeDataByUser, setResumeDataByUser] = useState();
  const [loading, setLoading] = useState(false);
  const resumes = resumeDataByUser?.resumes;

  useEffect(() => {
    const fetchAllResumeByUser = async () => {
      setLoading(true);
      const response = await getResumeByUser({ page });
      if (response.success) {
        const payload = {
          ...response,
          resumes: response?.resumes?.map((resume) => ({
            ...resume,
            workExperiences: resume.experiences,
          })),
        };
        setLoading(false);
        setResumeDataByUser(payload);
      }
    };
    fetchAllResumeByUser();
  }, [page]);

  return (
    <>
      <Header />

      <main className='w-full px-3 !py-6  mt-[71px] space-y-6 container-main'>
        <div className='space-y-1'>
          <h1 className='text-3xl font-bold capitalize text-black-2828'>Resume của bạn</h1>
          <p>
            <span className='text-green-308e'>Tổng đã tạo:</span> {resumeDataByUser?.pagination?.totalResumes}
          </p>
        </div>
        <div className='flex flex-col w-full gap-5 sm:grid md:grid-cols-2 lg:grid-cols-4'>
          {loading ? (
            Array.from({ length: 4 }).map((_, idx) => <ResumeSkeleton key={idx} />)
          ) : resumes?.length > 0 ? (
            resumes.map((resume) => {
              const createdAt = new Date(resume.created_at);
              const updatedAt = new Date(resume.updated_at);
              const wasUpdated = updatedAt.getTime() !== createdAt.getTime();

              const currentTemplate =
                resume.template?.template_code &&
                resumeTemplatesCategories
                  .flatMap((cat) => cat.templates)
                  .find((t) => t.id === resume.template.template_code);

              const TemplateComponent = currentTemplate?.component;
              const currntColorHex = currentTemplate?.colors?.[0];

              return (
                <Card
                  key={resume.id}
                  className='relative transition-colors border border-transparent rounded-lg group bg-secondary hover:border-border p-[5px]'
                >
                  <CardHeader className='flex flex-col items-center p-[10px] space-y-1'>
                    <Link href={`/quan-ly-resume/${resume.id}`} className='w-fit'>
                      <p className='font-semibold line-clamp-1'>{resume.title || 'No title'}</p>
                    </Link>
                    <p className='text-xs text-muted-foreground'>
                      {wasUpdated ? 'Cập nhật' : 'Tạo'} vào {updatedAt.toLocaleString('vi-VI')}
                    </p>
                  </CardHeader>
                  <CardContent className='h-[424px] lg:h-[325px] overflow-hidden rounded-lg relative p-0'>
                    <div className='pointer-events-none select-none'>
                      <ResumePreview
                        resumeData={resume}
                        currntColorHex={currntColorHex}
                        TemplateComponent={TemplateComponent}
                      />
                    </div>
                    <div className='absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent' />
                    <div className='absolute inset-0 z-10 flex items-center justify-center text-center transition-all duration-500 scale-90 rounded-lg opacity-0 bg-black/30 group-hover:opacity-100 group-hover:scale-100'>
                      <Link
                        href={`/quan-ly-resume/${resume.id}`}
                        className='relative text-[12px] px-2 py-1 rounded-sm font-semibold bg-white text-orange-f265 capitalize flex items-center gap-1 hover:underline transition-all'
                      >
                        <Pencil size={15} />
                        Chỉnh sửa
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : (
            <div className='font-semibold text-center col-span-full text-black-2828'>Không có resume nào</div>
          )}
        </div>

        <div>
          {!loading && (
            <CustomPagination
              totalPages={resumeDataByUser?.pagination?.totalPages ?? 1}
              currentPage={resumeDataByUser?.pagination?.currentPage ?? 1}
              onPageChange={setPage}
            />
          )}
        </div>
      </main>
    </>
  );
};

export default ResumesPage;
