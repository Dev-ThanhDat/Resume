import { useEffect, useRef, useState } from 'react';

const A4_HEIGHT = 1122; 

export const PaginatedPreview = ({ children }) => {
  const containerRef = useRef(null);
  const [pages, setPages] = useState([]);

  useEffect(() => {
    if (!containerRef.current) return;
    const content = containerRef.current;
    const blocks = [];
    let currentPage = [];
    let currentHeight = 0;

    Array.from(content.children).forEach((child) => {
      const childHeight = child.offsetHeight;
      if (currentHeight + childHeight > A4_HEIGHT) {
        blocks.push(currentPage);
        currentPage = [];
        currentHeight = 0;
      }
      currentPage.push(child);
      currentHeight += childHeight;
    });

    if (currentPage.length) blocks.push(currentPage);
    setPages(blocks);
  }, [children]);

  return (
    <div>
      {pages.map((page, i) => (
        <div key={i} className='relative bg-white w-[794px] h-[1122px] border mb-5 overflow-hidden'>
          <div className='p-5'>{page.map((el) => el)}</div>
          <span className='absolute px-2 py-1 text-xs bg-green-300 rounded bottom-2 left-2'>Trang {i + 1}</span>
        </div>
      ))}
      <div ref={containerRef} className='absolute hidden opacity-0'>
        {children}
      </div>
    </div>
  );
};
