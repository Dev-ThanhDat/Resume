import { Award, LoaderPinwheel } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { memo, useCallback, useState } from 'react';

const Badge = memo(({ children, className = '' }) => (
  <p className={`w-fit px-2 text-[12px] capitalize rounded-full ${className}`}>{children}</p>
));
Badge.displayName = 'Badge';

const TemplateItemPub = ({ data }) => {
  const [imgSrc, setImgSrc] = useState(data?.preview_url);
  console.log('🚀 TemplateItemPub.jsx:14 - imgSrc:', data?.preview_url);

  const handleImgError = useCallback(() => {
    setImgSrc('/images/not-found-template.png');
  }, []);

  return (
    <article className='bg-white flex flex-col mt-[120px] group p-5 rounded-xl'>
      <div className='mt-[-140px] rounded-xl relative bg-[#f8f8f8] p-[5px]'>
        <div className='absolute inset-0 z-10 flex items-center justify-center text-center transition-all duration-500 scale-90 rounded-lg opacity-0 bg-black/30 group-hover:opacity-100 group-hover:scale-100'>
          <Link
            href={`/chi-tiet-mau/${data?.slug}`}
            className='relative text-[12px] px-2 py-1 rounded-sm font-semibold bg-white text-orange-f265 capitalize flex items-center gap-1 hover:underline transition-all'
          >
            Chi tiết
          </Link>
        </div>

        <Image
          src={`${process.env.NEXT_PUBLIC_API_ENDPOINT}/uploads/${imgSrc}`}
          alt='Hình ảnh mẫu resume'
          width={488}
          height={692}
          priority
          className='block object-cover object-top w-full rounded-xl'
          onError={handleImgError}
        />
      </div>

      <div className='p-0 mt-auto'>
        <h3 className='text-xl font-medium capitalize truncate'>
          <Link href={`/chi-tiet-mau/${data?.slug}`}>{data?.title}</Link>
        </h3>

        <div className='flex items-center gap-2 mt-2'>
          <Badge className='bg-[#d5dde7]'>{data?.category?.name}</Badge>
          <Badge className='bg-[#d5dde7]'>{data?.level?.name}</Badge>
        </div>

        {data?.is_free ? (
          <Badge className='flex items-center gap-1 mt-2 ml-auto text-white bg-orange-f265'>
            <LoaderPinwheel size={13} /> Miễn phí
          </Badge>
        ) : (
          <Badge className='flex items-center gap-1 mt-2 ml-auto text-white bg-green-308e'>
            <Award size={13} /> Mất phí
          </Badge>
        )}
      </div>
    </article>
  );
};

export default memo(TemplateItemPub);
