import { SidebarMenu, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar';
import Link from 'next/link';

function TeamSwitcher() {
  const { open } = useSidebar();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        {open ? (
          <h2 className='text-2xl font-bold text-white'>
            <Link href={'/'}>PTD Resume</Link>
          </h2>
        ) : (
          <h2 className='text-lg font-bold text-white'>PR</h2>
        )}
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

export default TeamSwitcher;
