'use client';

import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from '@/components/ui/sidebar';
import { navData } from '@/utils/navData';
import dynamic from 'next/dynamic';

const NavMain = dynamic(() => import('@/components/SideBar/nav-main'), { ssr: false });
const NavUser = dynamic(() => import('@/components/SideBar/nav-user'));
const TeamSwitcher = dynamic(() => import('@/components/SideBar/team-switcher'));

function AppSidebar() {
  return (
    <Sidebar collapsible='icon'>
      <SidebarHeader className=' bg-green-1131'>
        <TeamSwitcher />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navData.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

export default AppSidebar;
