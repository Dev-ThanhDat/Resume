import Header from '@/components/Header';
import DetailTempalte from '@/components/public/Template/DetailTempalte';

const DetailTemplatePage = ({ params }) => {
  const { slug } = params;

  return (
    <div className='min-h-[calc(100vh-71px)] bg-gray-f9f7'>
      <Header />
      <div className='mt-[71px] container-main !py-6 '>
        <DetailTempalte slug={slug} />
      </div>
    </div>
  );
};

export default DetailTemplatePage;
