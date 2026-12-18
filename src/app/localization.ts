import { PROFILE, SUMMARY, EXPERIENCE, EDUCATION, SKILL_GROUPS, CONTACT } from './resume.data';
import { translations } from './translations';

export type Language = keyof typeof translations;
export const languages = Object.keys(translations) as Language[];

export function localizedResume(language: Language) {
  const labels = translations[language];
  const sections = ['home', 'summary', 'skills', 'experience', 'education', 'contact'] as const;
  const navLinks = sections.map(key => ({ label: labels[key], anchor: key + '-part' }));
  const split = SUMMARY.body2.indexOf('Beyond writing');
  const titleParts = PROFILE.title.split(/ (Developer) — /);
  if (language === 'en') {
    return {
      labels, navLinks, profile: PROFILE, summary: SUMMARY,
      approach: SUMMARY.body2.slice(0, split).trimEnd(), leadership: SUMMARY.body2.slice(split),
      titleParts,
      competencies: SUMMARY.coreCompetencies.split(' · '),
      skillGroups: SKILL_GROUPS, experience: EXPERIENCE, education: EDUCATION, contact: CONTACT,
    };
  }

  const t = translations[language];
  const months = ['Sep', 'Feb', 'Mar', 'May', 'Present'];
  const skills: Record<string, string> = {
    'Databases & Data': t.data, 'Methodologies & Tools': t.tools,
    'Automated Testing': t.testing, 'LLM Integrations': t.llm,
    'Cloud & DevOps': {ro:'Cloud și DevOps', de:'Cloud & DevOps', fr:'Cloud et DevOps', it:'Cloud e DevOps', es:'Nube y DevOps'}[language],
  };
  return {
    labels, navLinks,
    profile: {
      ...PROFILE,
      location: PROFILE.location.replace('Remote', t.remote).replace('Romania', t.country),
    },
    titleParts,
    summary: { ...SUMMARY, body: t.body, coreCompetencies: t.competencies },
    approach: t.approach, leadership: t.leadership,
    competencies: t.competencies.split(' · '),
    skillGroups: SKILL_GROUPS.map(group => ({
      category: skills[group.category] ?? group.category,
      originalCategory: group.category,
      skills: group.skills.map(skill => skills[skill] ?? skill),
    })),
    experience: EXPERIENCE.map((entry, index) => ({
      ...entry,
      period: entry.period.replace(/Sep|Feb|Mar|May|Present/g, word => t.months[months.indexOf(word)]),
      duration: t.durations[index],
      bullets: t.bullets[entry.company as keyof typeof t.bullets] ?? entry.bullets,
    })),
    education: [
      { ...EDUCATION[0], degree: t.degree, details: [
        { label: t.faculty, value: t.specialty }, { label: t.languageLabel, value: t.course },
      ] },
      { ...EDUCATION[1], degree: t.school, details: [{ label: t.focus, value: t.subject }] },
    ],
    contact: CONTACT.map(item => ({
      ...item, label: item.label === 'Phone' ? t.phone : item.label === 'Email' ? t.email : item.label,
    })),
  };
}
