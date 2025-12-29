import dynamic from 'next/dynamic';

const Header = dynamic(() => import('@/components/Header'), { ssr: false });
const TemplateListPage = dynamic(() => import('@/components/public/Template'), {
  ssr: false,
});

export default function HomePage() {
  return (
    <div className='min-h-[calc(100vh-71px)] bg-gray-f9f7'>
      <Header />
      <div className='mt-[71px] container-main py-6 '>
        <TemplateListPage />
      </div>
    </div>
  );
}
