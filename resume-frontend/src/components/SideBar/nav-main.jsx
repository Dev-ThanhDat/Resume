'use client';

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

function NavMain({ items }) {
  const pathname = usePathname();
  const { open, toggleSidebar } = useSidebar();

  return (
    <SidebarGroup>
      <SidebarMenu>
        {items.map((item) => {
          const hasSubItems = Array.isArray(item.items) && item.items.length > 0;
          const isMenuActive = !hasSubItems && item.url && pathname === item.url;
          const isSubmenuActive = hasSubItems && item.items.some((subItem) => subItem.url === pathname);

          return hasSubItems ? (
            <Collapsible key={item.title} asChild defaultOpen={isSubmenuActive} className='group/collapsible'>
              <SidebarMenuItem>
                <CollapsibleTrigger asChild>
                  <SidebarMenuButton
                    tooltip={item.title}
                    className={`justify-start w-full gap-2 group font-bold hover:bg-green-308e/10 ${isSubmenuActive ? 'bg-green-308e/10 text-green-308e ' : ' hover:text-green-308e '}`}
                  >
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                    <ChevronRight className='ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90' />
                  </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarMenuSub>
                    {item.items.map((subItem) => {
                      const isActiveSubItem = pathname === subItem.url;
                      return (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton
                            asChild
                            onClick={() => {
                              if (window.innerWidth < 768) {
                                toggleSidebar();
                              }
                            }}
                            className={
                              isActiveSubItem
                                ? 'text-green-308e  pointer-events-none before:content-[""] before:absolute before:left-[-10px]  before:h-full before:w-[3px] before:bg-green-308e'
                                : ''
                            }
                          >
                            <Link href={subItem?.url || ''}>
                              <span className='capitalize'>{subItem.title}</span>
                            </Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      );
                    })}
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          ) : (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                onClick={() => {
                  if (window.innerWidth < 768) {
                    toggleSidebar();
                  }
                }}
                tooltip={item.title}
                className={`p-2  ${isMenuActive ? 'bg-green-308e/10 text-green-308e pointer-events-none' : 'hover:bg-transparent hover:text-green-308e '}`}
              >
                <Link href={item?.url || ''}>
                  {item.icon && <item.icon />}
                  <span className='font-bold capitalize'>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}

export default NavMain;
