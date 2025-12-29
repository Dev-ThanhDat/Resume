/* eslint-disable @next/next/no-img-element */
'use client';

import { placeholders } from '@/utils/changeLanguage/placeholders';
import { translations } from '@/utils/changeLanguage/translations';
import { closestCenter, DndContext, PointerSensor, useDndContext, useSensor, useSensors } from '@dnd-kit/core';
import { restrictToFirstScrollableAncestor } from '@dnd-kit/modifiers';
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, Globe, Mail, MapPin, Phone } from 'lucide-react';
import { memo, useEffect, useState } from 'react';

/* ----------------- Sortable Wrapper ----------------- */
const WithSortable = ({ id, children }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    animateLayoutChanges: () => false,
  });
  const { over } = useDndContext();
  const isOver = over?.id === id;

  const customTransform = transform ? { x: transform.x, y: transform.y, scaleX: 1, scaleY: 1 } : null;

  const style = {
    transform: CSS.Transform.toString(customTransform),
    transition,
    opacity: isDragging ? 0.4 : isOver ? 0.8 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`rounded border ${isOver ? 'border-dashed border-gray-300 px-2' : 'border-transparent'}`}
    >
      {children}
    </div>
  );
};

/* ----------------- Droppable Placeholder ----------------- */
const DroppablePlaceholder = ({ id, text }) => (
  <WithSortable id={id}>
    <div className='p-2 text-center text-gray-400 border border-gray-300 border-dashed rounded'>{text}</div>
  </WithSortable>
);

/* ----------------- Section Wrapper ----------------- */
const SectionWrapper = ({ id, title, textColor, children }) => (
  <WithSortable id={id}>
    <div className='relative w-full cursor-move group'>
      <div className='flex items-center gap-2 mb-2' style={textColor}>
        <h2 className='text-[19px] font-bold select-none'>{title}</h2>
        <div className='h-[2px] w-full flex-1' style={{ backgroundColor: textColor.color }} />
      </div>
      {children}
    </div>
  </WithSortable>
);

/* ----------------- Helper ----------------- */
const isNotEmpty = (arr) => arr?.filter((item) => Object.values(item));
const hasContent = (section, resumeData) => {
  const sections = [
    'summary',
    'educations',
    'skills',
    'workExperiences',
    'projects',
    'certificates',
    'hobbies',
    'activities',
    'awards',
  ];
  if (sections.includes(section)) {
    return resumeData[section]?.length > 0;
  }
  if (section === 'summary') return Boolean(resumeData.summary);
  return false;
};

const TemplateSale1 = ({ currntColorHex, resumeData, setResumeData }) => {
  const {
    avatar_url,
    email,
    phone,
    address,
    username,
    job_title,
    dob,
    language,
    website,
    summary,
    color_hex,
    educations,
    workExperiences,
    skills,
    projects,
    certificates,
    hobbies,
    activities,
    awards,
    section_orders,
  } = resumeData;

  const [photoSrc, setPhotoSrc] = useState(avatar_url);
  const [sectionOrders, setSectionOrders] = useState(section_orders);

  const textColor = {
    color: color_hex?.trim() ? color_hex : currntColorHex,
  };

  useEffect(() => {
    if (!avatar_url) {
      setPhotoSrc('/images/default-avatar.png');
      return;
    }
    if (avatar_url instanceof File) {
      const objectUrl = URL.createObjectURL(avatar_url);
      setPhotoSrc(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
    setPhotoSrc(`${process.env.NEXT_PUBLIC_API_ENDPOINT}/uploads/${avatar_url}`);
  }, [avatar_url]);

  /* ----------------- Filters ----------------- */
  const educationsNotEmpty = isNotEmpty(educations);
  const skillsNotEmpty = isNotEmpty(skills);
  const workExperiencesNotEmpty = isNotEmpty(workExperiences);
  const projectsNotEmpty = isNotEmpty(projects);
  const certificatesNotEmpty = isNotEmpty(certificates);
  const hobbiesNotEmpty = isNotEmpty(hobbies);
  const activitiesNotEmpty = isNotEmpty(activities);
  const awardsNotEmpty = isNotEmpty(awards);

  const lang = language || 'vi';
  const t = translations[lang];
  const ph = placeholders[lang];

  const sensors = useSensors(useSensor(PointerSensor));

  /* ----------------- Handle Drag ----------------- */
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    let overId = over.id;

    if (overId === 'placeholder-left') {
      const oldIndex = sectionOrders?.findIndex((s) => s.section === active.id);
      if (oldIndex === -1) return;
      const newOrder = [...sectionOrders];
      newOrder[oldIndex].column = 'left';
      const movedItem = newOrder.splice(oldIndex, 1)[0];
      newOrder.push(movedItem);
      setSectionOrders(newOrder);
      setResumeData?.({ ...resumeData, section_orders: newOrder });
      return;
    }

    if (overId === 'placeholder-right') {
      const oldIndex = sectionOrders.findIndex((s) => s.section === active.id);
      if (oldIndex === -1) return;
      const newOrder = [...sectionOrders];
      newOrder[oldIndex].column = 'right';
      const movedItem = newOrder.splice(oldIndex, 1)[0];
      newOrder.push(movedItem);
      setSectionOrders(newOrder);
      setResumeData?.({ ...resumeData, section_orders: newOrder });
      return;
    }

    const oldIndex = sectionOrders.findIndex((s) => s.section === active.id);
    const newIndex = sectionOrders.findIndex((s) => s.section === overId);
    if (sectionOrders[oldIndex].column === sectionOrders[newIndex].column) {
      const newOrder = arrayMove(sectionOrders, oldIndex, newIndex);
      setSectionOrders(newOrder);
      setResumeData?.({ ...resumeData, section_orders: newOrder });
    } else {
      const newOrder = [...sectionOrders];
      newOrder[oldIndex].column = sectionOrders[newIndex].column;
      const movedItem = newOrder.splice(oldIndex, 1)[0];
      const insertIndex = newOrder.findIndex((s) => s.section === overId);
      newOrder.splice(insertIndex, 0, movedItem);
      setSectionOrders(newOrder);
      setResumeData?.({ ...resumeData, section_orders: newOrder });
    }
  };

  const sectionComponents = {
    summary: () => (
      <SectionWrapper id='summary' title={t.summary} textColor={textColor}>
        <p className='flex flex-col gap-2 mb-5 break-all '>
          {summary || <span className='text-gray-400'>{ph.summary}</span>}
        </p>
      </SectionWrapper>
    ),

    educations: () =>
      educations?.length > 0 && (
        <SectionWrapper id='educations' title={t.educations} textColor={textColor}>
          {educationsNotEmpty?.map((edu, index) => (
            <div key={index} className='flex flex-col gap-2 mb-5'>
              <div className='flex flex-wrap items-start justify-between gap-x-2 '>
                <p className='font-semibold break-all'>
                  {edu.school || <span className='text-gray-400'>{ph.school}</span>}
                </p>
                <div className='flex items-start gap-2 shrink-0 max-w-[190px] w-fit'>
                  &#40;
                  <p className='break-all'>
                    {edu.start_date || <span className='text-gray-400'>{ph.date_start}</span>}
                  </p>
                  <span>-</span>
                  <p className='break-all'>{edu.end_date || <span className='text-gray-400'>{ph.date_end}</span>}</p>
                  &#41;
                </div>
              </div>
              <p className='font-semibold break-all'>
                {edu.subjects || <span className='text-gray-400'>{ph.subjects}</span>}
              </p>
              {edu.description ? (
                <div
                  className='w-full break-all [&>ul]:list-disc [&>ul]:ml-6 [&>ol]:list-decimal [&>ol]:ml-6'
                  dangerouslySetInnerHTML={{ __html: edu.description }}
                />
              ) : (
                <span className='text-gray-400'>{ph.edu_description}</span>
              )}
            </div>
          ))}
        </SectionWrapper>
      ),

    skills: () =>
      skills?.length > 0 && (
        <SectionWrapper id='skills' title={t.skills} textColor={textColor}>
          {skillsNotEmpty?.map((skill, index) => (
            <div key={index} className='flex flex-col gap-2 mb-[10px]'>
              <p className='break-all'> {skill.name || <span className='text-gray-400'>{ph.skill_name}</span>}</p>
            </div>
          ))}
        </SectionWrapper>
      ),

    workExperiences: () =>
      workExperiences?.length > 0 && (
        <SectionWrapper id='workExperiences' title={t.workExperiences} textColor={textColor}>
          {workExperiencesNotEmpty?.map((exp, index) => (
            <div key={index} className='flex flex-col gap-2 mb-5'>
              <div className='flex flex-wrap items-start justify-between gap-x-2 '>
                <p className='font-semibold break-all'>
                  {exp.company || <span className='text-gray-400'>{ph.company}</span>}
                </p>
                <div className='flex items-start gap-2 shrink-0 max-w-[190px] w-fit'>
                  &#40;
                  <p className='break-all'>
                    {exp.start_date || <span className='text-gray-400'>{ph.date_start}</span>}
                  </p>
                  <span>-</span>
                  <p className='break-all'>{exp.end_date || <span className='text-gray-400'>{ph.date_end}</span>}</p>
                  &#41;
                </div>
              </div>
              <p className='break-all'>{exp.position || <span className='text-gray-400'>{ph.position}</span>}</p>
              {exp.description ? (
                <div
                  className='w-full break-all [&>ul]:list-disc [&>ul]:ml-6 [&>ol]:list-decimal [&>ol]:ml-6'
                  dangerouslySetInnerHTML={{ __html: exp.description }}
                />
              ) : (
                <span className='text-gray-400'>{ph.work_description}</span>
              )}
            </div>
          ))}
        </SectionWrapper>
      ),

    projects: () =>
      projects?.length > 0 && (
        <SectionWrapper id='projects' title={t.projects} textColor={textColor}>
          {projectsNotEmpty?.map((proj, index) => (
            <div key={index} className='flex flex-col gap-2 mb-5'>
              <div className='flex flex-wrap items-start justify-between gap-x-2 '>
                <p className='font-semibold break-all'>
                  {proj.name || <span className='text-gray-400'>{ph.project_name}</span>}
                </p>
                <div className='flex items-start gap-2 shrink-0 max-w-[190px] w-fit'>
                  &#40;
                  <p className='break-all'>
                    {' '}
                    {proj.start_date || <span className='text-gray-400'>{ph.date_start}</span>}
                  </p>
                  <span>-</span>
                  <p className='break-all'>{proj.end_date || <span className='text-gray-400'>{ph.date_end}</span>}</p>
                  &#41;
                </div>
              </div>
              <p className='break-all'>
                {proj.position || <span className='text-gray-400'>{ph.project_position}</span>}
              </p>
              {proj.description ? (
                <div
                  className='w-full break-all [&>ul]:list-disc [&>ul]:ml-6 [&>ol]:list-decimal [&>ol]:ml-6'
                  dangerouslySetInnerHTML={{ __html: proj.description }}
                />
              ) : (
                <span className='text-gray-400'>{ph.project_description}</span>
              )}
            </div>
          ))}
        </SectionWrapper>
      ),

    certificates: () =>
      certificates?.length > 0 && (
        <SectionWrapper id='certificates' title={t.certificates} textColor={textColor}>
          {certificatesNotEmpty?.map((cert, index) => (
            <div key={index} className='flex flex-col gap-2 mb-5'>
              <div className='flex flex-wrap items-center justify-between '>
                <p className='break-all'>{cert.name || <span className='text-gray-400'>{ph.cert_name}</span>}</p>
                <p className='break-all shrink-0'>
                  &#40; {cert.time || <span className='text-gray-400'>{ph.time}</span>} &#41;
                </p>
              </div>
            </div>
          ))}
        </SectionWrapper>
      ),

    hobbies: () =>
      hobbies?.length > 0 && (
        <SectionWrapper id='hobbies' title={t.hobbies} textColor={textColor}>
          {hobbiesNotEmpty?.map((hobb, index) => (
            <div key={index} className=' flex flex-col gap-2 mb-[10px]'>
              <p className='w-full break-all'>
                {hobb.description || <span className='text-gray-400'>{ph.hobby}</span>}
              </p>
            </div>
          ))}
        </SectionWrapper>
      ),

    activities: () =>
      activities?.length > 0 && (
        <SectionWrapper id='activities' title={t.activities} textColor={textColor}>
          {activitiesNotEmpty?.map((acti, index) => (
            <div key={index} className='flex flex-col gap-2 mb-5'>
              <div className='flex flex-wrap items-start justify-between gap-x-2 '>
                <p className='font-semibold break-all'>
                  {acti.name || <span className='text-gray-400'>{ph.acti_name}</span>}
                </p>
                <div className='flex items-start gap-2 shrink-0 max-w-[190px] w-fit'>
                  &#40;
                  <p className='break-all'>
                    {acti.start_date || <span className='text-gray-400'>{ph.date_start}</span>}
                  </p>
                  <span>-</span>
                  <p className='break-all'>{acti.end_date || <span className='text-gray-400'>{ph.date_end}</span>}</p>
                  &#41;
                </div>
              </div>
              <p className='break-all'>{acti.position || <span className='text-gray-400'>{ph.acti_position}</span>}</p>
              <p className='break-all'>
                {acti.description || <span className='text-gray-400'>{ph.acti_description}</span>}
              </p>
            </div>
          ))}
        </SectionWrapper>
      ),

    awards: () =>
      awards?.length > 0 && (
        <SectionWrapper id='awards' title={t.awards} textColor={textColor}>
          {awardsNotEmpty?.map((awa, index) => (
            <div key={index} className='flex flex-col gap-2 mb-5'>
              <div className='flex flex-wrap items-center justify-between '>
                <p className='break-all'>{awa.time || <span className='text-gray-400'>{ph.time}</span>}</p>
                <p className='break-all shrink-0'>
                  &#40; {awa.name || <span className='text-gray-400'>{ph.award_name}</span>} &#41;
                </p>
              </div>
            </div>
          ))}
        </SectionWrapper>
      ),
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      modifiers={[restrictToFirstScrollableAncestor]}
    >
      <div className='flex text-white '>
        <div className='w-[266px] bg-[#212f3f] p-[15px]'>
          <div className='w-[222px] mx-auto rounded-full overflow-hidden p-[6px] bg-white h-[222px] shrink-0 relative'>
            <img src={photoSrc} alt='Avatar' className='object-cover w-full h-full rounded-full' />
          </div>

          <h1 className='mt-5 text-2xl font-bold text-center break-words' style={textColor}>
            {username || ph.username}
          </h1>
          <h2 className='text-base text-center break-words' style={textColor}>
            {job_title || <span className='text-gray-400'>{ph.job_title}</span>}
          </h2>

          <div className='my-5 '>
            <div className='flex items-center gap-2' style={textColor}>
              <h2 className='text-xl font-bold select-none'>{t.personal_info}</h2>
              <div className='h-[2px] w-full flex-1 ' style={{ backgroundColor: `${textColor.color}` }} />
            </div>
            <div className=' mt-[10px] flex flex-col gap-2'>
              {[
                { icon: <Calendar />, value: dob, placeholder: ph.dob },
                { icon: <MapPin />, value: address, placeholder: ph.address },
                { icon: <Phone />, value: phone, placeholder: ph.phone },
                { icon: <Mail />, value: email, placeholder: ph.email },
                website && { icon: <Globe />, value: website, placeholder: ph.website },
              ]
                .filter(Boolean)
                .map((item, i) => {
                  const showValue = item.value || item.placeholder;
                  const isPlaceholder = !item.value;
                  return (
                    <div key={i} className='flex items-center gap-2'>
                      <span className='flex items-center justify-center w-6 h-6 p-1 border rounded-full'>
                        {item.icon}
                      </span>
                      <p className={`break-all ${isPlaceholder ? 'text-gray-400' : ''}`}>{showValue}</p>
                    </div>
                  );
                })}
            </div>
          </div>

          <SortableContext
            items={sectionOrders.filter((s) => s.column === 'left').map((s) => s.section)}
            strategy={verticalListSortingStrategy}
          >
            {sectionOrders.some((s) => s.column === 'left' && hasContent(s.section, resumeData)) ? (
              sectionOrders.map(({ section }, i) => {
                if (!hasContent(section, resumeData) || sectionOrders[i].column !== 'left') return null;
                const SectionComponent = sectionComponents[section];
                return SectionComponent ? <SectionComponent key={i} /> : null;
              })
            ) : (
              <DroppablePlaceholder id='placeholder-left' text={t.drop_here} />
            )}
          </SortableContext>
        </div>

        <div className='flex-1 text-black flex flex-col  p-[15px]'>
          <SortableContext
            items={sectionOrders.filter((s) => s.column === 'right').map((s) => s.section)}
            strategy={verticalListSortingStrategy}
          >
            {sectionOrders.some((s) => s.column === 'right' && hasContent(s.section, resumeData)) ? (
              sectionOrders.map(({ section }, i) => {
                if (!hasContent(section, resumeData) || sectionOrders[i].column !== 'right') return null;
                const SectionComponent = sectionComponents[section];
                return SectionComponent ? <SectionComponent key={i} /> : null;
              })
            ) : (
              <DroppablePlaceholder id='placeholder-right' text={t.drop_here} />
            )}
          </SortableContext>
        </div>
      </div>
    </DndContext>
  );
};

export default memo(TemplateSale1);
