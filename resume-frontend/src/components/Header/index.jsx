'use client';

import { logOut } from '@/apis/axios';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toastSuccess } from '@/hooks/useToast';
import { clearUser } from '@/redux/slices/userInfoSlice';
import { menus } from '@/utils/menu';
import { Cog, LogOut, Logs, User, UserCog, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

/* Component riêng cho auth button (login/register) */
const AuthButtons = ({ onClick }) => (
  <div className='flex flex-col gap-3 w-fit lg:flex-row'>
    <Link href='/dang-nhap' onClick={onClick}>
      <Button variant='auth' className='w-full lg:w-auto'>
        Đăng nhập
      </Button>
    </Link>
    <Link href='/dang-ky' onClick={onClick}>
      <Button className='w-full transition-all bg-transparent shadow-none lg:w-auto hover:bg-transparent hover:text-orange-fa4b hover:underline text-green-308e lg:text-white'>
        Đăng ký
      </Button>
    </Link>
  </div>
);

const Header = () => {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.userInfo);
  console.log('🚀 index.jsx:45 - userData:', userData);

  const [menuShow, setMenuShow] = useState(false);

  const handleLogOut = async () => {
    const response = await logOut();
    if (response.success) {
      dispatch(clearUser());
      router.push('/');
      toastSuccess(response.message);
    }
  };

  return (
    <header className='text-white h-[71px] flex fixed top-0 left-0 right-0 z-40 items-center bg-green-1131 px-[15px] py-[10px]'>
      <div className='flex items-center justify-between gap-5 container-main'>
        <Link href='/' className='w-fit'>
          <h2 className='text-2xl font-bold text-white whitespace-nowrap'>PTD Resume</h2>
        </Link>

        {menuShow && <div className='fixed inset-0 z-40 bg-black/50 lg:hidden' onClick={() => setMenuShow(false)} />}

        <nav
          className={`fixed top-0 bottom-0 left-0 z-50 flex-col gap-5 flex items-center justify-center w-full max-w-[85vw] p-5 bg-white text-green-308e 
          transition-transform duration-300 ease-in-out
          lg:p-0 lg:static lg:w-auto lg:bg-transparent lg:text-white lg:translate-x-0
          ${menuShow ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <button
            onClick={() => setMenuShow(false)}
            className='absolute flex items-center justify-center w-10 h-10 text-white rounded-lg lg:hidden bg-orange-fa4b top-5 right-5'
          >
            <X size={25} />
          </button>

          <ul className='flex flex-col items-center gap-5 lg:flex-row'>
            {menus?.map((link, index) => {
              if (link.url === '/quan-ly-resume' && !userData) return null;

              const isActive = pathname === link.url;
              return (
                <li key={index}>
                  <Link
                    href={link.url}
                    onClick={() => setMenuShow(false)}
                    className={`relative transition-colors  before:absolute before:content-[""] before:-bottom-[3px] before:right-0 before:h-[2px] before:w-0 before:bg-orange-fa4b before:transition-all before:duration-300 ${
                      isActive ? 'font-semibold before:w-full' : 'hover:before:w-full hover:before:left-0'
                    }`}
                  >
                    <span className='relative z-[1]'>{link.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className='block lg:hidden'>{!userData && <AuthButtons onClick={() => setMenuShow(false)} />}</div>
        </nav>

        <div className='flex items-center gap-5'>
          {!userData ? (
            <div className='hidden gap-3 lg:flex'>
              <AuthButtons />
            </div>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className='flex items-center gap-2 p-1 text-black bg-white rounded-full focus:outline-none'>
                  <User />
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                className='w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg'
                align='end'
                sideOffset={4}
              >
                <DropdownMenuGroup>
                  <Link href='/thong-tin-ca-nhan'>
                    <DropdownMenuItem className='capitalize cursor-pointer'>
                      <UserCog /> Thông tin cá nhân
                    </DropdownMenuItem>
                  </Link>
                </DropdownMenuGroup>
                {userData?.role === 'admin' && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <Link href='/quan-tri'>
                        <DropdownMenuItem className='capitalize cursor-pointer '>
                          <Cog />
                          Quản trị
                        </DropdownMenuItem>
                      </Link>
                    </DropdownMenuGroup>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem className='capitalize cursor-pointer' onClick={handleLogOut}>
                  <LogOut />
                  Đăng xuất
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <button onClick={() => setMenuShow(true)} className='block lg:hidden'>
            <Logs size={25} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
