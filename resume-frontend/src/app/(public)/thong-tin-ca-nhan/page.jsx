import Header from '@/components/Header';
import ProfileUser from '@/components/public/Profile';

export default function ProfilePage() {
  return (
    <div className='min-h-[calc(100vh-71px)] bg-gray-f9f7'>
      <Header />
      <div className='mt-[71px] container-main'>
        <ProfileUser />
      </div>
    </div>
  );
}
