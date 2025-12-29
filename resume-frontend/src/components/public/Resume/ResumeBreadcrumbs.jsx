import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { steps } from '@/utils/steps';
import { Fragment, memo } from 'react';

const ResumeBreadcrumbs = ({ currentStep, setCurrentStep }) => {
  return (
    <div className='sticky top-0 flex items-center p-2 bg-white border-b'>
      <Breadcrumb>
        <BreadcrumbList className='flex items-center justify-center'>
          {steps.map((step) => (
            <Fragment key={step.key}>
              <BreadcrumbItem className='text-[12px]'>
                {step.key === currentStep ? (
                  <BreadcrumbPage>{step.title}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <button onClick={() => setCurrentStep(step.key)}>{step.title}</button>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              <BreadcrumbSeparator className='last:hidden' />
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
};

export default memo(ResumeBreadcrumbs);
