import { Input } from '@/components/ui/input';

const UserQueries = () => {
  return (
    <section className='grid grid-cols-4 gap-5 p-5 bg-white rounded-lg'>
      <Input type='email' placeholder='Email' />
    </section>
  );
};

export default UserQueries;
