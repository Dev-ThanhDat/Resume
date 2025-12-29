/* eslint-disable @next/next/no-img-element */
'use client';

import { placeholders } from '@/utils/changeLanguage/placeholders';
import { translations } from '@/utils/changeLanguage/translations';
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useEffect, useState } from 'react';

/* ----------------- Sortable Wrapper ----------------- */
const WithSortable = ({ id, children }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    animateLayoutChanges: () => false,
  });

  const customTransform = transform ? { x: transform.x, y: transform.y, scaleX: 1, scaleY: 1 } : null;

  return (
    <div
      ref={setNodeRef}
      data-id={id}
      {...attributes}
      {...listeners}
      style={{
        transform: CSS.Transform.toString(customTransform),
        transition,
      }}
      className={` ${isDragging ? 'shadow-lg z-50 border p-2 rounded-md bg-white' : ''}`}
    >
      {children}
    </div>
  );
};

/* ----------------- Helper ----------------- */
const isNotEmpty = (arr) => arr?.filter((item) => Object.values(item));

/* ----------------- Section Wrapper ----------------- */
const SectionWrapper = ({ id, title, color, children }) => (
  <WithSortable id={id}>
    <div className='relative w-full group'>
      <h2 className='text-base font-bold uppercase select-none' style={{ borderBottom: `2px solid ${color}` }}>
        {title}
      </h2>
      {children}
    </div>
  </WithSortable>
);

const TemplateIt1 = ({ resumeData, setResumeData }) => {
  const {
    avatar_url,
    email,
    phone,
    address,
    language,
    username,
    job_title,
    dob,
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

  const textColor = { color: color_hex };

  const lang = language || 'vi';
  const t = translations[lang];
  const ph = placeholders[lang];

  useEffect(() => {
    if (section_orders?.length) {
      setSectionOrders([...section_orders]);
    }
  }, [section_orders]);

  /* ----------------- Avatar effect ----------------- */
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

  /* ----------------- DnD Sensors ----------------- */
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  /* ----------------- Handle Drag ----------------- */
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sectionOrders.findIndex((s) => s.section === active.id);
      const newIndex = sectionOrders.findIndex((s) => s.section === over.id);
      const newOrder = arrayMove(sectionOrders, oldIndex, newIndex);
      setSectionOrders(newOrder);
      setResumeData?.({ ...resumeData, section_orders: newOrder });
    }
  };

  /* ----------------- Sections ----------------- */
  const sectionComponents = {
    summary: () => (
      <SectionWrapper id='summary' title={t.summary} color={color_hex}>
        <div className='flex items-start w-full gap-5 pb-2 mt-3 border-b'>
          <p className='w-full mt-3 text-justify break-words'>
            {summary || <span className='text-gray-400'>{ph.summary}</span>}
          </p>
        </div>
      </SectionWrapper>
    ),

    educations: () =>
      educations?.length > 0 && (
        <SectionWrapper id='educations' title={t.educations} color={color_hex}>
          {educationsNotEmpty.map((edu, index) => (
            <div key={index} className='flex items-start w-full gap-5 pb-2 mt-3 border-b'>
              <div className='w-[170px] shrink-0 flex items-start gap-2'>
                <p>{edu.start_date || <span className='text-gray-400'>{ph.date_start}</span>}</p>
                <span>-</span>
                <p>{edu.end_date || <span className='text-gray-400'>{ph.date_end}</span>}</p>
              </div>
              <div className='flex-1'>
                <p className='font-semibold'>{edu.school || <span className='text-gray-400'>{ph.school}</span>}</p>
                <p className='font-semibold'>{edu.subjects || <span className='text-gray-400'>{ph.subjects}</span>}</p>
                {edu.description ? (
                  <div dangerouslySetInnerHTML={{ __html: edu.description }} />
                ) : (
                  <span className='text-gray-400'>{ph.edu_description}</span>
                )}
              </div>
            </div>
          ))}
        </SectionWrapper>
      ),

    skills: () =>
      skills?.length > 0 && (
        <SectionWrapper id='skills' title={t.skills} color={color_hex}>
          {skillsNotEmpty.map((skill, index) => (
            <div key={index} className='flex items-start w-full gap-5 pb-2 mt-3 border-b'>
              <p className='w-[170px] shrink-0'>
                {skill.name || <span className='text-gray-400'>{ph.skill_name}</span>}
              </p>
              <p className='w-full'>
                {skill.description || <span className='text-gray-400'>{ph.skill_description}</span>}
              </p>
            </div>
          ))}
        </SectionWrapper>
      ),

    workExperiences: () =>
      workExperiences?.length > 0 && (
        <SectionWrapper id='workExperiences' title={t.workExperiences} color={color_hex}>
          {workExperiencesNotEmpty?.map((exp, index) => (
            <div key={index} className='flex items-start w-full gap-5 pb-2 mt-3 border-b'>
              <div className='w-[170px] shrink-0 flex items-start gap-2'>
                <p className='w-full break-all'>
                  {exp.start_date || <span className='text-gray-400'>{ph.date_start}</span>}
                </p>
                <span>-</span>
                <p className='w-full break-all'>
                  {exp.end_date || <span className='text-gray-400'>{ph.date_end}</span>}
                </p>
              </div>
              <div className='flex flex-col flex-1 gap-1'>
                <p className='w-full font-semibold break-all'>
                  {exp.company || <span className='text-gray-400'>{ph.company}</span>}
                </p>
                <p className='w-full font-semibold break-all'>
                  {exp.position || <span className='text-gray-400'>{ph.position}</span>}
                </p>
                {exp.description ? (
                  <div
                    className='w-full break-all [&>ul]:list-disc [&>ul]:ml-6 [&>ol]:list-decimal [&>ol]:ml-6'
                    dangerouslySetInnerHTML={{ __html: exp.description }}
                  />
                ) : (
                  <span className='text-gray-400'>{ph.work_description}</span>
                )}
              </div>
            </div>
          ))}
        </SectionWrapper>
      ),

    projects: () =>
      projects?.length > 0 && (
        <SectionWrapper id='projects' title={t.projects} color={color_hex}>
          {projectsNotEmpty?.map((proj, index) => (
            <div key={index} className='flex items-start w-full gap-5 pb-2 mt-3 border-b'>
              <div className='w-[170px] shrink-0 flex items-start gap-2'>
                <p className='w-full break-all'>
                  {proj.start_date || <span className='text-gray-400'>{ph.date_start}</span>}
                </p>
                <span>-</span>
                <p className='w-full break-all'>
                  {proj.end_date || <span className='text-gray-400'>{ph.date_end}</span>}
                </p>
              </div>
              <div className='flex-1'>
                <p className='w-full font-semibold break-all'>
                  {proj.name || <span className='text-gray-400'>{ph.project_name}</span>}
                </p>
                <p className='w-full font-semibold break-all'>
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
            </div>
          ))}
        </SectionWrapper>
      ),

    certificates: () =>
      certificates?.length > 0 && (
        <SectionWrapper id='certificates' title={t.certificates} color={color_hex}>
          {certificatesNotEmpty?.map((cert, index) => (
            <div key={index} className='flex items-start w-full gap-5 pb-2 mt-3 border-b'>
              <p className='w-[170px] shrink-0 break-all'>
                {cert.time || <span className='text-gray-400'>{ph.time}</span>}
              </p>
              <p className='w-full break-all'>{cert.name || <span className='text-gray-400'>{ph.cert_name}</span>}</p>
            </div>
          ))}
        </SectionWrapper>
      ),

    hobbies: () =>
      hobbies?.length > 0 && (
        <SectionWrapper id='hobbies' title={t.hobbies} color={color_hex}>
          {hobbiesNotEmpty?.map((hobb, index) => (
            <div key={index} className='w-full pb-2 mt-3 border-b '>
              <p className='w-full break-all'>
                {hobb.description || <span className='text-gray-400'>{ph.hobby}</span>}
              </p>
            </div>
          ))}
        </SectionWrapper>
      ),

    activities: () =>
      activities?.length > 0 && (
        <SectionWrapper id='activities' title={t.activities} color={color_hex}>
          {activitiesNotEmpty?.map((acti, index) => (
            <div key={index} className='flex items-start w-full gap-5 pb-2 mt-3 border-b'>
              <div className='w-[170px] shrink-0 flex items-start gap-2'>
                <p className='w-full break-all'>
                  {acti.start_date || <span className='text-gray-400'>{ph.date_start}</span>}
                </p>
                <span>-</span>
                <p className='w-full break-all'>
                  {acti.end_date || <span className='text-gray-400'>{ph.date_end}</span>}
                </p>
              </div>
              <div className='flex flex-col flex-1 gap-1'>
                <p className='w-full font-semibold break-all'>
                  {acti.name || <span className='text-gray-400'>{ph.acti_name}</span>}
                </p>
                <p className='w-full font-semibold break-all'>
                  {acti.position || <span className='text-gray-400'>{ph.acti_position}</span>}
                </p>
                <p className='w-full break-all'>
                  {acti.description || <span className='text-gray-400'>{ph.acti_description}</span>}
                </p>
              </div>
            </div>
          ))}
        </SectionWrapper>
      ),

    awards: () =>
      awards?.length > 0 && (
        <SectionWrapper id='awards' title={t.awards} color={color_hex}>
          {awardsNotEmpty?.map((awa, index) => (
            <div key={index} className='flex items-start w-full gap-5 pb-2 mt-3 border-b'>
              <p className='w-[170px] shrink-0 break-all'>
                {awa.time || <span className='text-gray-400'>{ph.time}</span>}
              </p>
              <p className='w-full break-all'>{awa.name || <span className='text-gray-400'>{ph.award_name}</span>}</p>
            </div>
          ))}
        </SectionWrapper>
      ),
  };

  return (
    <div className='flex flex-col p-5 gap-[50px] text-[13px]' style={textColor}>
      <div className='flex gap-[24px]'>
        <div className='w-[121px] h-[170px] shrink-0 relative'>
          <img src={photoSrc} alt='Avatar' className='object-cover w-full h-full' />
        </div>
        <div>
          <h1 className='text-2xl font-bold break-all'>{username || ph.username}</h1>
          <h2 className='text-base break-all'>{job_title || <span className='text-gray-400'>{ph.job_title}</span>}</h2>
          <div className='flex flex-col gap-1 mt-2'>
            <p>
              <b>{t.dob}:</b> {dob || <span className='text-gray-400'>{ph.dob}</span>}
            </p>
            <p>
              <b>{t.address}:</b> {address || <span className='text-gray-400'>{ph.address}</span>}
            </p>
            <p>
              <b>{t.phone}:</b> {phone || <span className='text-gray-400'>{ph.phone}</span>}
            </p>
            <p>
              <b>{t.email}:</b> {email || <span className='text-gray-400'>{ph.email}</span>}
            </p>
            {website && (
              <p>
                <b>Website:</b> {website}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className='flex flex-col w-full gap-5'>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          modifiers={[restrictToVerticalAxis]}
        >
          <SortableContext items={sectionOrders?.map((s) => s.section)} strategy={verticalListSortingStrategy}>
            {sectionOrders.map(({ section }, i) => {
              const SectionComponent = sectionComponents[section];
              return SectionComponent ? <SectionComponent key={i} /> : null;
            })}
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
};

export default TemplateIt1;
