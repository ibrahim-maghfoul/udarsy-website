import type { BlogPost } from './_data';

export const enPosts: BlogPost[] = [
  {
    id: 'what-is-udarsy',
    slug: 'what-is-udarsy',
    title: "What is Udarsy? Morocco's #1 Educational Platform",
    description:
      "Udarsy is a free digital learning platform built for Moroccan students from middle school through the BAC. Thousands of courses, exercises, and past exams — all aligned with the official curriculum.",
    excerpt:
      "Discover how Udarsy is transforming education in Morocco with thousands of free courses, exercises, and national exams — all online.",
    category: 'Introduction',
    tags: ['udarsy', 'educational platform', 'morocco', 'online courses'],
    date: '2025-09-01',
    readTime: '9 min',
    coverImage:
      '/blog/qu-est-ce-que-udarsy.jpeg',
    keywords: ['udarsy', 'educational platform morocco', 'online courses morocco'],
    blocks: [
      {
        type: 'p',
        text: "Udarsy is a digital educational platform designed specifically for Moroccan students, from middle school through the Baccalaureate. Our mission is simple: make quality education accessible to everyone, everywhere in Morocco, for free. Whether you are in 9th grade in Marrakech or in your final BAC year in Oujda, you deserve the same learning resources.",
      },
      {
        type: 'h2',
        text: 'Key Features',
      },
      {
        type: 'ul',
        items: [
          'Full curriculum browser — School → Level → Track → Subject → Lesson',
          'PDF course downloads for offline study',
          'Real-time chat rooms organized by level and track',
          'Interactive school calendar with personal event management',
          'Community contributions hub and leaderboard',
          'Certified teacher and instructor profiles',
        ],
      },
      {
        type: 'cta',
        text: 'Start learning for free today and join thousands of Moroccan students on Udarsy.',
        href: '/signup',
        label: 'Create free account',
      },
    ],
  },

  {
    id: 'pass-bac-morocco',
    slug: 'how-to-pass-bac-morocco',
    title: 'How to Pass Your BAC in Morocco — Methods & Resources 2025',
    description:
      'Practical guide to passing the Moroccan Baccalaureate with honors. Study schedule, memorization techniques, and recommended Udarsy resources.',
    excerpt:
      'Optimal study schedule, memorization techniques, and Udarsy resources to pass your Moroccan BAC with honors.',
    category: 'Study Tips',
    tags: ['bac morocco', 'bac revision', 'baccalaureate', 'high school morocco'],
    date: '2025-09-15',
    readTime: '11 min',
    coverImage:
      '/blog/comment-reussir-son-bac-maroc.jpeg',
    keywords: ['bac morocco 2025', 'pass baccalaureate morocco', 'bac revision morocco'],
    blocks: [
      {
        type: 'p',
        text: "The Moroccan Baccalaureate is the exam that determines access to higher education. Passing the BAC with a good grade is not reserved for the most gifted students — it is primarily a matter of organization, method, and access to the right resources. This guide gathers the most effective strategies, validated by thousands of Moroccan students.",
      },
      {
        type: 'h2',
        text: 'Top Study Strategies',
      },
      {
        type: 'ul',
        items: [
          'Start your revision plan at least four months before the exams',
          'Allocate study time based on subject coefficients',
          'Work through past national exams to get familiar with question formats',
          'Use the BAC grade calculator to simulate your final scores',
          'Join study chat rooms to revise with classmates',
          'Sleep at least eight hours the night before each exam',
        ],
      },
      {
        type: 'cta',
        text: 'Access all BAC courses, exercises, and past exams for free on Udarsy.',
        href: '/courses',
        label: 'Explore BAC courses',
      },
    ],
  },

  {
    id: 'free-high-school-courses',
    slug: 'free-high-school-courses-morocco',
    title: 'Free Courses for High School Students in Morocco',
    description:
      'Math, Physics, Biology, History-Geography, Arabic... Thousands of free PDF courses and videos aligned with the official Moroccan curriculum.',
    excerpt:
      'Math, Physics, Biology, History-Geography... Thousands of PDF courses and videos aligned with the official Moroccan program, available for free.',
    category: 'Courses',
    tags: ['free courses', 'high school morocco', 'curriculum', 'bac subjects'],
    date: '2025-10-01',
    readTime: '9 min',
    coverImage:
      '/blog/cours-gratuits-lycee-maroc.jpeg',
    keywords: ['free high school courses morocco', 'math courses morocco', 'physics morocco'],
    blocks: [
      {
        type: 'p',
        parts: [
          { text: "Udarsy provides a complete course library for all Moroccan high school levels. Every course is aligned with the official Ministry of Education curriculum and can be accessed for free from any device. Use the " },
          { text: 'Explorer page', href: '/courses' },
          { text: " to browse by level, track, and subject." },
        ],
      },
      {
        type: 'h2',
        text: 'Available Subjects',
      },
      {
        type: 'ul',
        items: [
          'Mathematics — Calculus, Algebra, Probability & Statistics',
          'Physics-Chemistry — Mechanics, Electricity, Thermodynamics, Organic Chemistry',
          'Life & Earth Sciences (SVT) — All tracks',
          'Arabic Language & Islamic Education',
          'French Language — Literature & Linguistics',
          'History-Geography — Moroccan national curriculum',
          'Philosophy — All tracks',
          'Economics & Social Sciences',
        ],
      },
      {
        type: 'cta',
        text: 'Access thousands of free PDF courses, videos, and exercises for Moroccan high school.',
        href: '/courses',
        label: 'Explore courses',
      },
    ],
  },

  {
    id: 'getting-started',
    slug: 'getting-started-udarsy',
    title: 'First Steps on Udarsy — Complete Getting Started Guide',
    description:
      'How to create your account, set up your profile, choose your subjects, and get the most out of Udarsy from your very first session.',
    excerpt:
      'New to Udarsy? This guide walks you through setting up your space, accessing courses, and tracking your progress step by step.',
    category: 'Guide',
    tags: ['beginner guide', 'getting started', 'registration', 'udarsy profile'],
    date: '2025-10-15',
    readTime: '8 min',
    coverImage:
      '/blog/premiers-pas-sur-udarsy.jpeg',
    keywords: ['how to use udarsy', 'getting started udarsy', 'create udarsy account'],
    blocks: [
      {
        type: 'p',
        text: "Just discovered Udarsy and not sure where to begin? This guide walks you through every step, from creating your account to your first productive study session. Each step is designed to help you quickly take advantage of everything the platform offers.",
      },
      {
        type: 'h2',
        text: 'Getting Started in 6 Steps',
      },
      {
        type: 'ul',
        items: [
          'Step 1 — Create your account in 30 seconds (email or Google)',
          'Step 2 — Complete your profile: level, track, photo',
          'Step 3 — Browse courses via the Explorer',
          'Step 4 — Download PDFs for offline study',
          'Step 5 — Join community chat rooms and contribute resources',
          'Step 6 — Stay informed with the news section and school calendar',
        ],
      },
      {
        type: 'cta',
        text: 'Create your free account and start learning right now.',
        href: '/signup',
        label: 'Create my account',
      },
    ],
  },

  {
    id: 'study-chat-rooms',
    slug: 'study-chat-rooms-udarsy',
    title: 'Study Chat Rooms — Study Together on Udarsy',
    description:
      "Udarsy's chat rooms let Moroccan students collaborate, ask questions, and study in groups by subject and level in real time.",
    excerpt:
      "Join thousands of Moroccan students in Udarsy's study chat rooms to ask questions and study together in real time.",
    category: 'Features',
    tags: ['study chat', 'collaboration', 'study group', 'moroccan students'],
    date: '2025-11-01',
    readTime: '7 min',
    coverImage:
      '/blog/salles-chat-etude-udarsy.jpeg',
    keywords: ['study chat morocco', 'revision group morocco', 'udarsy chat'],
    blocks: [
      {
        type: 'p',
        parts: [
          { text: "Studying alone can be draining. That is why Udarsy integrates a real-time chat room system: virtual spaces where thousands of Moroccan students meet every day to ask questions, share methods, and revise together. Access your chat room from your " },
          { text: 'profile', href: '/profile/chat' },
          { text: '.' },
        ],
      },
      {
        type: 'h2',
        text: 'Chat Room Features',
      },
      {
        type: 'ul',
        items: [
          'Rooms organized by school level and track',
          'Emoji reactions and threaded replies',
          'Private classroom rooms for verified teachers (invite code)',
          'Message reporting to maintain a respectful environment',
          'Message history kept for later reference',
        ],
      },
      {
        type: 'cta',
        text: "Join your study room and connect with thousands of Moroccan classmates.",
        href: '/profile/chat',
        label: 'Access chat rooms',
      },
    ],
  },

  {
    id: 'subscriptions',
    slug: 'udarsy-subscriptions-free-pro-premium',
    title: 'Free, Pro or Premium — Which Udarsy Plan in 2025?',
    description:
      'Detailed comparison of Udarsy plans: included content, downloads, pricing, and benefits of each offer for Moroccan students.',
    excerpt:
      'Full comparison of Udarsy plans — what is included in each offer, value for money, and how to choose the right subscription.',
    category: 'Guide',
    tags: ['udarsy subscription', 'udarsy price', 'pro premium plan', 'pricing morocco'],
    date: '2025-11-15',
    readTime: '8 min',
    coverImage:
      '/blog/abonnements-udarsy-gratuit-pro-premium.jpeg',
    keywords: ['udarsy subscription price', 'udarsy pro premium', 'educational platform pricing morocco'],
    blocks: [
      {
        type: 'p',
        parts: [
          { text: "Udarsy offers three access levels to fit every profile and budget. The vast majority of content is free, but paid plans unlock significant advantages for demanding students. Compare all options on the " },
          { text: 'Pricing page', href: '/pricing' },
          { text: '.' },
        ],
      },
      {
        type: 'h2',
        text: 'Plan Comparison',
      },
      {
        type: 'ul',
        items: [
          'Free — Core courses, 10 PDF downloads/month, community chat, basic progress tracking',
          'Pro (199 MAD/month or 900 MAD/year) — Premium courses, 100 downloads/month, no ads',
          'Premium (299 MAD/month or 1 900 MAD/year) — Unlimited downloads, priority support, Premium badge',
        ],
      },
      {
        type: 'cta',
        text: 'Compare all plans and choose the one that fits your needs.',
        href: '/pricing',
        label: 'View full pricing',
      },
    ],
  },

  {
    id: 'become-teacher-instructor',
    slug: 'become-teacher-instructor-udarsy',
    title: 'Become a Teacher or Instructor on Udarsy — Full Guide',
    description:
      "Share your knowledge and reach thousands of Moroccan students. Learn how to apply as a teacher or instructor on Udarsy.",
    excerpt:
      "Teachers and educational content creators — join the Udarsy community and share your expertise with thousands of Moroccan students.",
    category: 'Teachers',
    tags: ['udarsy teacher', 'instructor', 'content creator', 'teacher morocco'],
    date: '2025-12-01',
    readTime: '9 min',
    coverImage:
      '/blog/devenir-enseignant-instructeur-udarsy.jpeg',
    keywords: ['become teacher udarsy', 'instructor platform morocco', 'share courses morocco'],
    blocks: [
      {
        type: 'p',
        text: "Udarsy would be nothing without its teachers and content creators. The quality of the platform relies on the diversity and expertise of those who share their knowledge. If you are an active teacher, advanced student, or subject matter expert, you can join the Udarsy community and impact the trajectory of thousands of students across Morocco.",
      },
      {
        type: 'h2',
        text: 'Teacher vs Instructor — Key Differences',
      },
      {
        type: 'ul',
        items: [
          'Teacher — Verified professor who creates private classroom rooms with invite codes, manages students, and has a public profile in the teacher directory',
          'Instructor — Content creator who publishes video courses and PDFs, tracked via a personal dashboard (views, downloads, ratings)',
          'Apply as teacher: submit a 5-minute demo video + verification documents',
          'Apply as instructor: submit first courses for quality review by the team',
        ],
      },
      {
        type: 'cta',
        text: "Join the Udarsy teacher and instructor community and impact thousands of students.",
        href: '/apply-teacher',
        label: 'Apply as teacher',
      },
    ],
  },

  {
    id: 'offline-courses',
    slug: 'offline-courses-download',
    title: 'Study Offline — Download Your Courses on Udarsy',
    description:
      'How to download your PDF courses on Udarsy for offline study. Perfect for low-connectivity areas or studying on the go.',
    excerpt:
      "No internet needed to revise! Download your PDF courses and study anywhere, even without a connection.",
    category: 'Features',
    tags: ['offline courses', 'PDF download', 'offline study', 'mobile'],
    date: '2025-12-15',
    readTime: '6 min',
    coverImage:
      '/blog/cours-hors-ligne-telechargement.jpeg',
    keywords: ['offline courses morocco', 'download PDF courses morocco', 'udarsy offline'],
    blocks: [
      {
        type: 'p',
        parts: [
          { text: "Internet access is not always guaranteed, especially in rural areas or during network outages. Relying on a stable connection to study the night before an exam is a risk you should not take. That is why Udarsy lets you download all courses as PDFs for offline access. Visit the " },
          { text: 'download hub', href: '/download' },
          { text: ' to get started.' },
        ],
      },
      {
        type: 'h2',
        text: 'Download Quotas by Plan',
      },
      {
        type: 'ul',
        items: [
          'Free plan — 10 PDF downloads per month',
          'Pro plan — 100 downloads per month',
          'Premium plan — Unlimited downloads',
          'Downloads reset on the 1st of each month',
          'Organize downloads by subject folders for quick revision access',
        ],
      },
      {
        type: 'cta',
        text: "Access the download hub and prepare to study anywhere.",
        href: '/download',
        label: 'Go to downloads',
      },
    ],
  },

  {
    id: 'contributions-hub',
    slug: 'community-contributions-hub',
    title: 'The Contributions Hub — Share Your Resources on Udarsy',
    description:
      "Submit your revision notes, exercises, and courses on Udarsy, climb the leaderboard, and help thousands of Moroccan students succeed.",
    excerpt:
      "Join the Udarsy community by submitting your study resources, climb the leaderboard, and make a real difference for your classmates.",
    category: 'Community',
    tags: ['contributions', 'community', 'share resources', 'udarsy leaderboard'],
    date: '2026-01-10',
    readTime: '7 min',
    coverImage:
      '/blog/hub-contributions-communaute.jpeg',
    keywords: ['udarsy contributions', 'share revision notes morocco', 'student leaderboard morocco'],
    blocks: [
      {
        type: 'p',
        parts: [
          { text: "Udarsy is not just a passive course platform — it is a living community where students actively help each other. The " },
          { text: 'Contributions Hub', href: '/contributions' },
          { text: " is where every member can share their own educational resources and enrich the common library for all Moroccan students." },
        ],
      },
      {
        type: 'h2',
        text: 'Accepted Resource Types',
      },
      {
        type: 'ul',
        items: [
          'Revision sheets (PDF, Word, scanned image)',
          'Exercises with or without detailed solutions',
          'Chapter summaries — clear and well-structured',
          'Links to reliable educational videos or websites',
          'Regional or local exams not yet on Udarsy',
          'Diagrams, summary tables, mind maps',
        ],
      },
      {
        type: 'cta',
        text: "Share your resources and contribute to the success of thousands of Moroccan students.",
        href: '/contributions',
        label: 'Go to contributions hub',
      },
    ],
  },

  {
    id: 'school-calendar-2025-2026',
    slug: 'school-calendar-morocco-2025-2026',
    title: 'Moroccan School Calendar 2025-2026 — All Important Dates',
    description:
      'Back to school, holidays, Brevet and BAC exams in Morocco for the 2025-2026 year. Check the official calendar and sync it with Udarsy.',
    excerpt:
      'All official dates of the Moroccan school calendar 2025-2026: holidays, exams, start of term, and key events — synced on Udarsy.',
    category: 'Calendar',
    tags: ['school calendar', 'morocco 2025', 'school holidays', 'bac brevet dates'],
    date: '2026-01-20',
    readTime: '7 min',
    coverImage:
      '/blog/calendrier-scolaire-maroc-2025-2026.jpeg',
    keywords: ['moroccan school calendar 2025-2026', 'school holidays morocco', 'bac dates morocco 2026'],
    blocks: [
      {
        type: 'p',
        parts: [
          { text: "Organizing your school year starts with knowing all the important dates. Udarsy centralizes the official Ministry of Education calendar directly on the " },
          { text: 'Calendar page', href: '/calendar' },
          { text: ', enriched with a personal space where you can add your own reminders, tests, and todos.' },
        ],
      },
      {
        type: 'h2',
        text: '2025-2026 Key Dates Overview',
      },
      {
        type: 'ul',
        items: [
          'Back to school: early September 2025',
          '1st semester: September 2025 – January 2026',
          '2nd semester: January 2026 – June 2026',
          'Brevet (BEPC) exams: late June 2026',
          'BAC normal session: June 2026 — resit session: July 2026',
          'Summer holidays from mid-June 2026',
        ],
      },
      {
        type: 'cta',
        text: 'Looking for the current academic year? View the updated 2026-2027 Moroccan school calendar.',
        href: '/blog/calendrier-scolaire-maroc-2026-2027',
        label: 'View 2026-2027 calendar',
      },
    ],
  },
  {
    id: 'school-calendar-2026-2027',
    slug: 'calendrier-scolaire-maroc-2026-2027',
    title: 'Moroccan School Calendar 2026-2027: Official Holidays, Public Holidays & Exams',
    description: 'Complete 2026-2027 Moroccan school calendar: back-to-school dates, 5 official holiday periods, national holidays, Brevet and BAC 2027 exams.',
    excerpt: 'Official 2026-2027 school holiday dates in Morocco, national holidays, and exam schedules.',
    category: 'Calendar',
    tags: ['moroccan school calendar 2026-2027', 'school holidays morocco', 'bac 2027'],
    date: '2026-09-01',
    readTime: '5 min',
    coverImage: '/blog/calendrier-scolaire-maroc-2026-2027.jpeg',
    keywords: ['moroccan school calendar 2026-2027', 'school holidays morocco 2026 2027', 'bac morocco 2027'],
    blocks: [
      {
        type: 'p',
        text: 'The Moroccan Ministry of National Education sets a unified academic calendar each year for primary, middle, and high schools. Here are the official holiday and key dates for 2026-2027.',
      },
      {
        type: 'h2',
        text: '2026-2027 School Holiday Periods in Morocco (Ministerial Decision No. 047.26)',
      },
      {
        type: 'ul',
        items: [
          '1st Mid-Term Break (Autumn): Sunday Oct 18 – Sunday Oct 25, 2026 (8 days — classes resume Monday Oct 26)',
          '2nd Mid-Term Break (Winter): Sunday Dec 6 – Sunday Dec 13, 2026 (8 days — classes resume Monday Dec 14)',
          'Mid-Year School Holidays: Sunday Jan 24 – Sunday Jan 31, 2027 (8 days — classes resume Monday Feb 1)',
          '3rd Mid-Term Break (Spring): Sunday Mar 21 – Sunday Mar 28, 2027 (8 days — classes resume Monday Mar 29)',
          '4th Mid-Term Break: Sunday May 9 – Sunday May 16, 2027 (8 days — classes resume Monday May 17)',
        ],
      },
      {
        type: 'h2',
        text: 'Official National Public Holidays (no school)',
      },
      {
        type: 'ul',
        items: [
          'Unity Day (Aïd Al Wahda): Saturday Oct 31, 2026 (1 day)',
          'Green March Anniversary: Friday Nov 6, 2026 (1 day)',
          'Independence Day: Wednesday Nov 18, 2026 (1 day)',
          'Gregorian New Year: Friday Jan 1, 2027 (1 day)',
          'Independence Manifesto Day: Monday Jan 11, 2027 (1 day)',
          'Amazigh New Year (Id Yennayer): Thursday Jan 14, 2027 (1 day)',
          'Labor Day: Saturday May 1, 2027 (1 day)',
        ],
      },
      {
        type: 'h2',
        text: 'Religious Holidays 2026-2027 (estimated lunar dates)',
      },
      {
        type: 'ul',
        items: [
          'Eid Al-Fitr (29 Ramadan – 2 Shawwal 1448): expected around March 2027 (3–4 days off)',
          'Eid Al-Adha (9 – 11 Dhu Al-Hijjah 1448): expected mid-May 2027 (3 days off)',
          '1st Muharram (Islamic New Year 1449): expected early June 2027 (1 day off)',
        ],
      },
      {
        type: 'p',
        text: 'Note: Exact religious holiday dates are confirmed by the Moroccan Ministry of Habous and Islamic Affairs based on lunar sighting.',
      },
      {
        type: 'cta',
        text: 'Open the interactive 2026-2027 school calendar and plan your BAC preparation on Udarsy.',
        href: '/calendar',
        label: 'Open 2026-2027 calendar',
      },
    ],
  },
];