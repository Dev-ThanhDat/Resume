import CustomBreadcrumb from '@/components/CustomBreadcrumb';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { House } from 'lucide-react';

const breadcrumbItems = [
  {
    type: 'link',
    href: '/quan-tri',
    icon: <House />,
  },
  {
    type: 'separator',
  },
  {
    type: 'page',
    label: 'Tổng quan',
  },
];

const DashboardPage = () => {
  return (
    <section>
      <header className='fixed flex w-full bg-white h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12'>
        <div className='flex items-center gap-2 px-4'>
          <SidebarTrigger className='-ml-1' />
          <Separator orientation='vertical' className='mr-2 data-[orientation=vertical]:h-4' />
          <CustomBreadcrumb items={breadcrumbItems} />
        </div>
      </header>
      <div></div>
    </section>
  );
};

export default DashboardPage;
