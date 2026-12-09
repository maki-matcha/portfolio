import type { IconType } from 'react-icons'
import {
  SiReact, SiChakraui, SiTailwindcss, SiHtml5, SiPhp, SiMysql, SiMongodb, SiExpress, SiNodedotjs,
  SiPrisma, SiFigma, SiGit, SiGithub, SiClaude, SiTypescript, SiVite,
} from 'react-icons/si'
import { LuCode, LuPalette } from 'react-icons/lu'

export type Skill = { name: string; icon: IconType }
export type SkillGroup = { group: 'Frontend' | 'Backend' | 'Tools'; skills: Skill[] }

/** Grouped skills from the resume ("Frameworks & Libraries", "Tools and Architecture"). */
export const skillGroups: SkillGroup[] = [
  {
    group: 'Frontend',
    skills: [
      { name: 'React', icon: SiReact },
      { name: 'Chakra UI', icon: SiChakraui },
      { name: 'Tailwind CSS', icon: SiTailwindcss },
      { name: 'HTML5', icon: SiHtml5 },
      { name: 'TypeScript', icon: SiTypescript }, // TODO(maki): not on the resume — keep only if you're comfortable with it (this site is TS).
      { name: 'Vite', icon: SiVite },
    ],
  },
  {
    group: 'Backend',
    skills: [
      { name: 'Node.js', icon: SiNodedotjs },
      { name: 'Express', icon: SiExpress },
      { name: 'Prisma', icon: SiPrisma },
      { name: 'MySQL', icon: SiMysql },
      { name: 'MongoDB (MERN)', icon: SiMongodb },
      { name: 'PHP', icon: SiPhp },
    ],
  },
  {
    group: 'Tools',
    skills: [
      { name: 'Figma', icon: SiFigma },
      { name: 'Canva', icon: LuPalette },
      { name: 'Git', icon: SiGit },
      { name: 'GitHub', icon: SiGithub },
      { name: 'VS Code', icon: LuCode },
      { name: 'Claude Code', icon: SiClaude },
    ],
  },
]

/** Short chip list for the Home page band. */
export const homeSkillChips = [
  'React', 'Chakra UI', 'Tailwind CSS', 'HTML5', 'Express', 'Prisma',
  'MySQL', 'MERN Stack', 'PHP', 'Figma', 'Git & GitHub', 'AI-assisted dev',
]

export const languages = ['Tagalog', 'English']
