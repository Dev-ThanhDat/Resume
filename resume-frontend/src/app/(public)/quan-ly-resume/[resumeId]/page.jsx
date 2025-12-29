import ResumeEditor from '@/components/public/Resume/ResumeEditor';

const CreateResumePage = ({ params }) => {
  const { resumeId } = params;

  return <ResumeEditor resumeId={resumeId} />;
};

export default CreateResumePage;
