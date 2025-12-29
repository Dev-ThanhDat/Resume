import { ChevronsUpDown, House, LogOut, UserCog } from 'lucide-react';

import { logOut } from '@/apis/axios';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar';
import { toastSuccess } from '@/hooks/useToast';
import { getDetailAUser } from '@/redux/actions/userAction';
import { clearUser } from '@/redux/slices/userInfoSlice';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';

function NavUser() {
  const { isMobile } = useSidebar();
  const dispatch = useDispatch();
  const router = useRouter();
  const { detailUser } = useSelector((state) => state.user);
  const userData = detailUser?.user;

  useEffect(() => {
    dispatch(getDetailAUser());
  }, [dispatch]);

  const handleLogOut = async () => {
    const response = await logOut();
    if (response.success) {
      dispatch(clearUser());
      router.push('/');
      toastSuccess(response.message);
    }
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size='lg'
              className='data-[state=open]:bg-green-308e/10  data-[state=open]:text-black-5757'
            >
              <Avatar className='w-8 h-8 rounded-lg'>
                <AvatarImage
                  src={`${process.env.NEXT_PUBLIC_API_ENDPOINT}/uploads/${userData?.avatar_url}`}
                  alt={userData?.username}
                />
                <AvatarFallback className='rounded-lg text-black-2828'>
                  {userData?.username?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className='grid flex-1 text-sm leading-tight text-left'>
                <span className='font-semibold truncate text-green-308e'>{userData?.username}</span>
                <span className='text-xs truncate '>{userData?.email}</span>
              </div>
              <ChevronsUpDown className='ml-auto size-4' />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className='rounded-lg ' side={isMobile ? 'bottom' : 'right'} align='end' sideOffset={4}>
            <DropdownMenuGroup>
              <Link href={'/'}>
                <DropdownMenuItem className='capitalize cursor-pointer'>
                  <House />
                  Trang chủ
                </DropdownMenuItem>
              </Link>
            </DropdownMenuGroup>
            <DropdownMenuGroup>
              <Link href='/thong-tin-ca-nhan'>
                <DropdownMenuItem className='capitalize cursor-pointer'>
                  <UserCog /> Thông tin cá nhân
                </DropdownMenuItem>
              </Link>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem className='capitalize cursor-pointer' onClick={handleLogOut}>
              <LogOut />
              Đăng xuất
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

export default NavUser;
