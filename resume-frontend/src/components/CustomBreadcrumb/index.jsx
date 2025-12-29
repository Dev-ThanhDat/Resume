'use client';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const CustomBreadcrumb = ({ items }) => {
  const pathname = usePathname();

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {items.map((item, index) => {
          if (item.type === 'separator') {
            return (
              <BreadcrumbSeparator key={`separator-${index}`} className='hidden md:block'>
                {item.content || '/'}
              </BreadcrumbSeparator>
            );
          }

          if (item.type === 'link') {
            const isActive = pathname === item.href;
            return (
              <BreadcrumbItem key={item.href} className='hidden md:block'>
                <BreadcrumbLink asChild>
                  <Link
                    href={item.href}
                    tabIndex={isActive ? -1 : 0}
                    style={isActive ? { pointerEvents: 'none', cursor: 'default', opacity: 0.6 } : {}}
                    onClick={(e) => {
                      if (isActive) e.preventDefault();
                    }}
                  >
                    {item.icon ? (
                      <Button
                        size='icon'
                        className={`bg-white border size-6 text-green-308e hover:bg-green-308e hover:text-white`}
                        disabled={isActive}
                      >
                        {item.icon}
                      </Button>
                    ) : (
                      item.label
                    )}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
            );
          }

          if (item.type === 'page') {
            return (
              <BreadcrumbItem key={`page-${index}`}>
                <BreadcrumbPage>{item.label}</BreadcrumbPage>
              </BreadcrumbItem>
            );
          }

          return null;
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default CustomBreadcrumb;
