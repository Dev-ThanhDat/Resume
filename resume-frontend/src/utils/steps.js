import ActivitiesForm from '@/components/public/Resume/Form/ActivitiesForm';
import AwardsForm from '@/components/public/Resume/Form/AwardsForm';
import CertificatesForm from '@/components/public/Resume/Form/CertificatesForm';
import EducationForm from '@/components/public/Resume/Form/EducationForm';
import HobbiesForm from '@/components/public/Resume/Form/HobbiesForm';
import PersonalInfoForm from '@/components/public/Resume/Form/PersonalInfoForm';
import ProjectsForm from '@/components/public/Resume/Form/ProjectsForm';
import SkillsForm from '@/components/public/Resume/Form/SkillsForm';
import WorkExperienceForm from '@/components/public/Resume/Form/WorkExperienceForm';

export const steps = [
  { title: 'Thông tin cá nhân', component: PersonalInfoForm, key: 'thong-tin-ca-nhan' },
  { title: 'Học vấn', component: EducationForm, key: 'hoc-van' },
  { title: 'Kỹ năng', component: SkillsForm, key: 'ky-nang' },
  { title: 'Kinh nghiệm làm việc', component: WorkExperienceForm, key: 'kinh-nghiem-lam-viec' },
  { title: 'Dự án', component: ProjectsForm, key: 'du-an' },
  { title: 'Chứng chỉ / Chứng nhận', component: CertificatesForm, key: 'chung-chi-chung-nhan' },
  { title: 'Sở thích', component: HobbiesForm, key: 'so-thich' },
  { title: 'Hoạt động', component: ActivitiesForm, key: 'hoat-dong' },
  { title: 'Giải thưởng', component: AwardsForm, key: 'giai-thuong' },
];
