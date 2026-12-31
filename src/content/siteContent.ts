/**
 * Single source of truth for all site text, accessible labels, section IDs, and links.
 */

export const SITE_URL = '';
export const SITE_TITLE = 'Oscar Corral | Product Designer';
export const SITE_DESCRIPTION =
  'Oscar Corral is a product designer and multidisciplinary creative who turns complex problems into clear solutions.';

export const LINKEDIN_URL = 'https://www.linkedin.com/in/crral/';

export const PORTRAIT_IMAGE = '/assets/aistudio/Portrait_001_071d6ca7.png';
export const PORTRAIT_ALT = 'Portrait of Oscar Corral';

export const CONTACT_EMAIL = 'uxcorral@gmail.com';
export const FORM_ENDPOINT = 'https://formspree.io/f/mljnvjkp';
export const RECAPTCHA_SITE_KEY = '6LfMYlUuAAAAAAYlcwK-PfnKzfvCYLiH4zR_Rlqd';

export const HIDE_PLACEHOLDER_PROJECTS = false;

export type SectionId = 'top' | 'projects' | 'about' | 'contact';

export interface NavItem {
  id: 'home' | 'projects' | 'about' | 'linkedin';
  label: string;
  href: string;
  external: boolean;
  sectionId?: SectionId;
}

export const SHOW_PROJECT_FACTS = true;

export interface ProjectFact {
  label: string;
  value: string;
}

export interface ProjectProcessStep {
  number: string;
  title: string;
  text: string;
}

export interface ProjectImageFrame {
  src: string;
  alt: string;
  caption: string;
}

export interface ProjectResultItem {
  value: string;
  label: string;
}

export interface ProjectCaseStudy {
  summary: string;
  facts: ProjectFact[];
  coverImage?: string;
  coverImageAlt?: string;
  overview: string[];
  problem: {
    paragraphs: string[];
    keyQuestion: string;
  };
  process: {
    intro: string;
    steps: ProjectProcessStep[];
    image: ProjectImageFrame;
  };
  solution: {
    intro: string;
    images: [ProjectImageFrame, ProjectImageFrame, ProjectImageFrame];
  };
  results: {
    intro: string;
    items: ProjectResultItem[];
  };
}

export interface ProjectItem {
  slug: string;
  title: string;
  summary: string;
  glowColor: string;
  illustration: 1 | 2 | 3 | 4;
  image?: string;
  imageAlt?: string;
  isPlaceholder: boolean;
  caseStudy: ProjectCaseStudy;
}

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'unified-design-system',
    title: 'Unified Design System',
    summary: 'One shared library that keeps every product consistent.',
    glowColor: '#06B6D4',
    illustration: 1,
    isPlaceholder: true,
    caseStudy: {
      summary:
        'Summary goes here. In two or three sentences, say what the problem was, what you did and what changed, so a busy reader can stop here and still know the story.',
      facts: [
        { label: 'Role', value: 'What you were responsible for' },
        { label: 'Timeline', value: 'Start, finish or length' },
        { label: 'Team', value: 'Who you worked with' },
        { label: 'Tools', value: 'The main ones you used' },
      ],
      overview: [
        'Introduce the product, the people who use it and why this work mattered. One or two short paragraphs are enough.',
      ],
      problem: {
        paragraphs: [
          "Describe what wasn't working and how you knew. Say who it affected and what it cost them.",
        ],
        keyQuestion:
          'End with the one question this project had to answer.',
      },
      process: {
        intro:
          'Show how you got from the question to the answer. Keep only the steps that changed the design.',
        steps: [
          {
            number: '01',
            title: 'Learn',
            text: 'What you found out, and from whom.',
          },
          {
            number: '02',
            title: 'Explore',
            text: 'The directions you tried, and why you dropped some.',
          },
          {
            number: '03',
            title: 'Test',
            text: 'What you tested, and what you changed because of it.',
          },
        ],
        image: {
          src: '',
          alt: '',
          caption: 'Sketches, flows or early versions',
        },
      },
      solution: {
        intro:
          'Show the final design and explain the two or three decisions that mattered most.',
        images: [
          { src: '', alt: '', caption: 'Main screen' },
          { src: '', alt: '', caption: 'First key decision' },
          { src: '', alt: '', caption: 'Second key decision' },
        ],
      },
      results: {
        intro:
          "Say what changed after launch. Use real numbers only. If you don't have any, use a short quote or what you learned.",
        items: [
          { value: '00%', label: 'Result to add' },
          { value: '00%', label: 'Result to add' },
          { value: '00%', label: 'Result to add' },
        ],
      },
    },
  },
  {
    slug: 'mobile-banking-app',
    title: 'Mobile Banking App',
    summary: 'Sending money and tracking spending in a few clear steps.',
    glowColor: '#3B82F6',
    illustration: 2,
    isPlaceholder: true,
    caseStudy: {
      summary:
        'Summary goes here. In two or three sentences, say what the problem was, what you did and what changed, so a busy reader can stop here and still know the story.',
      facts: [
        { label: 'Role', value: 'What you were responsible for' },
        { label: 'Timeline', value: 'Start, finish or length' },
        { label: 'Team', value: 'Who you worked with' },
        { label: 'Tools', value: 'The main ones you used' },
      ],
      overview: [
        'Introduce the product, the people who use it and why this work mattered. One or two short paragraphs are enough.',
      ],
      problem: {
        paragraphs: [
          "Describe what wasn't working and how you knew. Say who it affected and what it cost them.",
        ],
        keyQuestion:
          'End with the one question this project had to answer.',
      },
      process: {
        intro:
          'Show how you got from the question to the answer. Keep only the steps that changed the design.',
        steps: [
          {
            number: '01',
            title: 'Learn',
            text: 'What you found out, and from whom.',
          },
          {
            number: '02',
            title: 'Explore',
            text: 'The directions you tried, and why you dropped some.',
          },
          {
            number: '03',
            title: 'Test',
            text: 'What you tested, and what you changed because of it.',
          },
        ],
        image: {
          src: '',
          alt: '',
          caption: 'Sketches, flows or early versions',
        },
      },
      solution: {
        intro:
          'Show the final design and explain the two or three decisions that mattered most.',
        images: [
          { src: '', alt: '', caption: 'Main screen' },
          { src: '', alt: '', caption: 'First key decision' },
          { src: '', alt: '', caption: 'Second key decision' },
        ],
      },
      results: {
        intro:
          "Say what changed after launch. Use real numbers only. If you don't have any, use a short quote or what you learned.",
        items: [
          { value: '00%', label: 'Result to add' },
          { value: '00%', label: 'Result to add' },
          { value: '00%', label: 'Result to add' },
        ],
      },
    },
  },
  {
    slug: 'delivery-dashboard',
    title: 'Delivery Dashboard',
    summary: 'Live routes, delays and next steps in a single view.',
    glowColor: '#06B6D4',
    illustration: 3,
    isPlaceholder: true,
    caseStudy: {
      summary:
        'Summary goes here. In two or three sentences, say what the problem was, what you did and what changed, so a busy reader can stop here and still know the story.',
      facts: [
        { label: 'Role', value: 'What you were responsible for' },
        { label: 'Timeline', value: 'Start, finish or length' },
        { label: 'Team', value: 'Who you worked with' },
        { label: 'Tools', value: 'The main ones you used' },
      ],
      overview: [
        'Introduce the product, the people who use it and why this work mattered. One or two short paragraphs are enough.',
      ],
      problem: {
        paragraphs: [
          "Describe what wasn't working and how you knew. Say who it affected and what it cost them.",
        ],
        keyQuestion:
          'End with the one question this project had to answer.',
      },
      process: {
        intro:
          'Show how you got from the question to the answer. Keep only the steps that changed the design.',
        steps: [
          {
            number: '01',
            title: 'Learn',
            text: 'What you found out, and from whom.',
          },
          {
            number: '02',
            title: 'Explore',
            text: 'The directions you tried, and why you dropped some.',
          },
          {
            number: '03',
            title: 'Test',
            text: 'What you tested, and what you changed because of it.',
          },
        ],
        image: {
          src: '',
          alt: '',
          caption: 'Sketches, flows or early versions',
        },
      },
      solution: {
        intro:
          'Show the final design and explain the two or three decisions that mattered most.',
        images: [
          { src: '', alt: '', caption: 'Main screen' },
          { src: '', alt: '', caption: 'First key decision' },
          { src: '', alt: '', caption: 'Second key decision' },
        ],
      },
      results: {
        intro:
          "Say what changed after launch. Use real numbers only. If you don't have any, use a short quote or what you learned.",
        items: [
          { value: '00%', label: 'Result to add' },
          { value: '00%', label: 'Result to add' },
          { value: '00%', label: 'Result to add' },
        ],
      },
    },
  },
  {
    slug: 'ai-writing-assistant',
    title: 'AI Writing Assistant',
    summary: 'Helpful suggestions that keep the writer in control.',
    glowColor: '#C93C4B',
    illustration: 4,
    isPlaceholder: true,
    caseStudy: {
      summary:
        'Summary goes here. In two or three sentences, say what the problem was, what you did and what changed, so a busy reader can stop here and still know the story.',
      facts: [
        { label: 'Role', value: 'What you were responsible for' },
        { label: 'Timeline', value: 'Start, finish or length' },
        { label: 'Team', value: 'Who you worked with' },
        { label: 'Tools', value: 'The main ones you used' },
      ],
      overview: [
        'Introduce the product, the people who use it and why this work mattered. One or two short paragraphs are enough.',
      ],
      problem: {
        paragraphs: [
          "Describe what wasn't working and how you knew. Say who it affected and what it cost them.",
        ],
        keyQuestion:
          'End with the one question this project had to answer.',
      },
      process: {
        intro:
          'Show how you got from the question to the answer. Keep only the steps that changed the design.',
        steps: [
          {
            number: '01',
            title: 'Learn',
            text: 'What you found out, and from whom.',
          },
          {
            number: '02',
            title: 'Explore',
            text: 'The directions you tried, and why you dropped some.',
          },
          {
            number: '03',
            title: 'Test',
            text: 'What you tested, and what you changed because of it.',
          },
        ],
        image: {
          src: '',
          alt: '',
          caption: 'Sketches, flows or early versions',
        },
      },
      solution: {
        intro:
          'Show the final design and explain the two or three decisions that mattered most.',
        images: [
          { src: '', alt: '', caption: 'Main screen' },
          { src: '', alt: '', caption: 'First key decision' },
          { src: '', alt: '', caption: 'Second key decision' },
        ],
      },
      results: {
        intro:
          "Say what changed after launch. Use real numbers only. If you don't have any, use a short quote or what you learned.",
        items: [
          { value: '00%', label: 'Result to add' },
          { value: '00%', label: 'Result to add' },
          { value: '00%', label: 'Result to add' },
        ],
      },
    },
  },
];

export const VISIBLE_PROJECTS: ProjectItem[] = HIDE_PLACEHOLDER_PROJECTS
  ? PROJECTS.filter((project) => !project.isPlaceholder)
  : PROJECTS;

export const SITE_CONTENT = {
  skipToContent: 'Skip to content',
  wordmark: {
    firstLine: 'oscar',
    secondLine: 'corral',
    href: '/#top',
    ariaLabel: 'Oscar Corral, home',
  },
  navigation: {
    ariaLabel: 'Primary navigation',
    mobileDialogLabel: 'Navigation menu',
    openMenuLabel: 'Open navigation menu',
    closeMenuLabel: 'Close navigation menu',
    items: [
      {
        id: 'home',
        label: 'Home',
        href: '/#top',
        external: false,
        sectionId: 'top',
      },
      {
        id: 'projects',
        label: 'Projects',
        href: '/#projects',
        external: false,
        sectionId: 'projects',
      },
      {
        id: 'about',
        label: 'About',
        href: '/#about',
        external: false,
        sectionId: 'about',
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        href: LINKEDIN_URL,
        external: true,
      },
    ] as NavItem[],
    cta: {
      label: "Let's talk",
      href: '#contact',
      targetSectionId: 'contact' as SectionId,
    },
  },
  themeToggle: {
    switchLabel: 'Dark mode',
  },
  hero: {
    greeting: "Hi I'm Oscar,",
    headlineLine1: 'Product Designer',
    headlineLine2: '& Multidisciplinary Creative',
    introLine1:
      "I'm a systems thinker, a quick study, and a seasoned designer.",
    introLine2: 'I turn complex problems into clear solutions.',
    primaryCta: {
      label: 'View projects',
      href: '#projects',
      targetSectionId: 'projects' as SectionId,
    },
  },
  projectsSection: {
    headlinePrefix: 'Selected ',
    headlineAccent: 'projects',
    placeholderLabel: 'Placeholder',
    viewCaseStudyLabel: 'View case study',
    listAriaLabel: 'Selected projects',
  },
  aboutSection: {
    headlinePrefix: 'About ',
    headlineAccent: 'me',
    story: [
      "I've been a creative problem solver throughout my career: first as an architect and entrepreneur, and now as a product designer who uses AI to work quickly and efficiently.",
      'I can take raw concepts from designers and non-designers and skillfully turn them into rapid prototypes we can build on.',
      'I learn tools and skills very quickly, and thrive inside cross-functional teams.',
    ] as const,
    skillsTitle: 'Skills',
    skills: [
      'Design systems',
      'Product strategy',
      'Rapid prototyping',
      'AI-assisted design',
      'Systems thinking',
      'User research',
      'Usability testing',
      'Cross-functional collaboration',
    ] as const,
    toolsTitle: 'Tools',
    tools: [
      'Figma',
      'FigJam',
      'Claude AI',
      'Google AI Studio',
      'Vercel',
      'VS Code',
      'GitHub',
      'Webflow',
    ] as const,
    portraitPlaceholderLabel: 'Portrait placeholder',
  },
  contactForm: {
    sectionHeadlinePrefix: 'Contact ',
    sectionHeadlineAccent: 'me',
    headlinePrefix: "Let's ",
    headlineAccent: 'talk',
    subtext: 'Have a role or project in mind? Send me a message.',
    fields: {
      name: 'Name',
      email: 'Email',
      message: 'Message',
      honeypot: 'Website',
    },
    submitLabel: 'Send message',
    sendingLabel: 'Sending...',
    errors: {
      name: 'Enter your name.',
      email: 'Enter an email address like name@example.com.',
      message: 'Write a short message.',
    },
    limits: {
      name: 50,
      email: 50,
      message: 450,
    },
    limitMessages: {
      name: "You've reached the 50 character limit.",
      email: "You've reached the 50 character limit.",
      message: "You've reached the 450 character limit.",
    },
    messages: {
      mailtoPrefix:
        "Your email app should open with your message. If it doesn't, email me at ",
      success: 'Your message was sent successfully',
      failurePrefix:
        "Your message couldn't be sent. Try again, or email me at ",
    },
    dialogLabel: "Let's talk",
    closeDialogLabel: 'Close',
  },
  caseStudy: {
    backLinkLabel: 'All projects',
    placeholderTag: 'Placeholder content',
    nextProjectLabel: 'Next project',
    sectionTitles: {
      overview: 'Overview',
      problem: 'Problem',
      process: 'Process',
      solution: 'Solution',
      results: 'Results',
    },
  },
  notFound: {
    title: 'Page not found | Oscar Corral',
    headlinePrefix: 'Page ',
    headlineAccent: 'not found',
    message: "This page doesn't exist or has moved.",
    ctaLabel: 'Back to home',
  },
  externalLinkHint: '(opens in a new tab)',
} as const;
