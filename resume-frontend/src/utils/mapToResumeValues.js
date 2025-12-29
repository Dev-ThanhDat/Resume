export function mapToResumeValues(data) {
  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    language: data.language,
    fontSize: data.fontSize || '13',
    font: data.font || 'inter',
    created_at: data.created_at,
    updated_at: data.updated_at,
    template_id: data.template_id,
    template_code: data.template?.template_code,
    color_hex: data.color_hex,
    avatar_url: data.avatar_url,
    email: data.email,
    phone: data.phone,
    address: data.address,
    username: data.username,
    job_title: data.job_title,
    dob: data.dob,
    website: data.website,
    summary: data.summary,

    educations: data.educations?.map((edu) => ({
      school: edu.school,
      subjects: edu.subjects,
      start_date: edu.start_date,
      end_date: edu.end_date,
      description: edu.description,
    })),

    workExperiences: data.experiences?.map((exp) => ({
      company: exp.company || undefined,
      position: exp.position || undefined,
      start_date: exp.start_date || undefined,
      end_date: exp.end_date || undefined,
      description: exp.description || undefined,
    })),

    skills: data.skills?.map((skill) => ({
      name: skill.name,
      description: skill.description,
      rating: skill.rating,
    })),

    projects: data.projects?.map((proj) => ({
      name: proj.name,
      position: proj.position,
      start_date: proj.start_date,
      end_date: proj.end_date,
      description: proj.description,
    })),

    certificates: data.certificates?.map((cert) => ({
      name: cert.name,
      time: cert.time,
      place: cert.place,
    })),

    hobbies: data.hobbies?.map((hobby) => ({
      description: hobby.description,
    })),

    activities: data.activities?.map((act) => ({
      name: act.name,
      position: act.position,
      start_date: act.start_date,
      end_date: act.end_date,
      description: act.description,
    })),

    awards: data.awards?.map((award) => ({
      name: award.name,
      time: award.time,
    })),

    section_orders: Array.from(data.section_orders || [])
      .sort((a, b) => a.position - b.position)
      .map((s) => ({ section: s.section, column: s.column })),
  };
}
