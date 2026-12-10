export type SupportedLocale = 'en' | 'fr' | 'ar';
export type CefrLevelCode = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface LocalizedText {
  en: string;
  fr: string;
  ar: string;
}

export interface GermanLevel {
  code: CefrLevelCode;
  name: LocalizedText;
  description: LocalizedText;
  badge: string;
  available: boolean;
}

export interface PodcastTopic {
  slug: string;
  level: CefrLevelCode;
  title: LocalizedText;
  description: LocalizedText;
  iconName: 'laugh' | 'coffee' | 'plane' | 'sparkles';
  accentBg: string;
  available: boolean;
}

export interface TranscriptLine {
  id: string;
  speaker: string;
  startSec: number;
  endSec: number;
  de: string;
  translations: LocalizedText;
  note?: LocalizedText;
}

export interface VocabItem {
  word: string;
  article?: 'der' | 'die' | 'das' | 'die (pl.)';
  partOfSpeech: string;
  plural?: string;
  translations: LocalizedText;
  exampleDe: string;
}

export interface QuizQuestion {
  id: string;
  question: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
}

export interface PodcastEpisode {
  slug: string;
  level: CefrLevelCode;
  topic: string;
  episodeNumber: number;
  titleDe: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  durationLabel: string;
  durationSeconds: number;
  /** Optional hosted MP3/OGG URL (e.g. R2 CDN). When omitted, the player uses built-in German voice narration. */
  audioUrl?: string;
  narrator: string;
  tags: string[];
  transcript: TranscriptLine[];
  vocabulary: VocabItem[];
  quiz: QuizQuestion[];
}

export const GERMAN_LEVELS: GermanLevel[] = [
  {
    code: 'A1',
    name: {
      en: 'Beginner',
      fr: 'Débutant',
      ar: 'مبتدئ',
    },
    description: {
      en: 'Everyday words, slow clear speech, and short fun stories.',
      fr: 'Mots du quotidien, prononciation lente et courtes histoires amusantes.',
      ar: 'كلمات يومية، نطق بطيء وواضح، وقصص قصيرة وممتعة.',
    },
    badge: 'CEFR A1',
    available: true,
  },
  {
    code: 'A2',
    name: {
      en: 'Elementary',
      fr: 'Élémentaire',
      ar: 'أساسي',
    },
    description: {
      en: 'Daily routines, shopping, travel, and simple conversations.',
      fr: 'Routines quotidiennes, achats, voyages et conversations simples.',
      ar: 'الروتين اليومي، التسوق، السفر ومحادثات بسيطة.',
    },
    badge: 'CEFR A2',
    available: false,
  },
  {
    code: 'B1',
    name: {
      en: 'Intermediate',
      fr: 'Intermédiaire',
      ar: 'متوسط',
    },
    description: {
      en: 'Opinions, work situations, culture, and natural storytelling.',
      fr: 'Opinions, situations professionnelles, culture et récits naturels.',
      ar: 'الآراء، مواقف العمل، الثقافة وسرد القصص.',
    },
    badge: 'CEFR B1',
    available: false,
  },
  {
    code: 'B2',
    name: {
      en: 'Upper Intermediate',
      fr: 'Intermédiaire avancé',
      ar: 'فوق المتوسط',
    },
    description: {
      en: 'Debates, news analysis, idioms, and fluent discussions.',
      fr: 'Débats, analyse d’actualité, expressions et discussions fluides.',
      ar: 'نقاشات، تحليل الأخبار، تعابير اصطلاحية وحوارات متقدمة.',
    },
    badge: 'CEFR B2',
    available: false,
  },
  {
    code: 'C1',
    name: {
      en: 'Advanced',
      fr: 'Avancé',
      ar: 'متقدم',
    },
    description: {
      en: 'Nuanced podcasts, academic themes, and native-speed humor.',
      fr: 'Podcasts nuancés, thèmes académiques et humour à vitesse native.',
      ar: 'بودكاست معمّق، مواضيع أكاديمية وفكاهة بسرعة المتحدث الأصلي.',
    },
    badge: 'CEFR C1',
    available: false,
  },
  {
    code: 'C2',
    name: {
      en: 'Mastery',
      fr: 'Maîtrise',
      ar: 'إتقان',
    },
    description: {
      en: 'Literature, satire, regional dialects, and rapid-fire dialogue.',
      fr: 'Littérature, satire, dialectes régionaux et dialogues rapides.',
      ar: 'أدب، سخرية، لهجات إقليمية وحوارات سريعة.',
    },
    badge: 'CEFR C2',
    available: false,
  },
];

export const GERMAN_PODCAST_TOPICS: PodcastTopic[] = [
  {
    slug: 'humor',
    level: 'A1',
    title: {
      en: 'Humor & Funny Stories',
      fr: 'Humour & Histoires Drôles',
      ar: 'فكاهة وقصص مضحكة',
    },
    description: {
      en: 'Laugh while learning real A1 German with lighthearted everyday misunderstandings.',
      fr: 'Riez tout en apprenant l’allemand A1 avec des quiproquos du quotidien.',
      ar: 'اضحك وتعلّم الألمانية مستوى A1 مع مواقف يومية طريفة.',
    },
    iconName: 'laugh',
    accentBg: '#f0faf5',
    available: true,
  },
  {
    slug: 'daily-life',
    level: 'A1',
    title: {
      en: 'Daily Life',
      fr: 'Vie Quotidienne',
      ar: 'الحياة اليومية',
    },
    description: {
      en: 'Ordering coffee, meeting neighbors, and morning routines.',
      fr: 'Commander un café, rencontrer ses voisins et routines du matin.',
      ar: 'طلب القهوة، التعرف على الجيران والروتين الصباحي.',
    },
    iconName: 'coffee',
    accentBg: '#f5f8f6',
    available: false,
  },
  {
    slug: 'travel',
    level: 'A1',
    title: {
      en: 'Travel & City',
      fr: 'Voyage & Ville',
      ar: 'السفر والمدينة',
    },
    description: {
      en: 'Train stations, hotels, and asking for directions in Germany.',
      fr: 'Gares, hôtels et demander son chemin en Allemagne.',
      ar: 'محطات القطار، الفنادق والسؤال عن الاتجاهات في ألمانيا.',
    },
    iconName: 'plane',
    accentBg: '#f5f8f6',
    available: false,
  },
];

export const GERMAN_PODCAST_EPISODES: PodcastEpisode[] = [
  {
    slug: 'story1',
    level: 'A1',
    topic: 'humor',
    episodeNumber: 1,
    titleDe: 'Der sprechende Kaffeeautomat',
    title: {
      en: 'The Talking Coffee Machine',
      fr: 'La Machine à Café Parlante',
      ar: 'آلة القهوة الناطقة',
    },
    subtitle: {
      en: 'Lukas is very sleepy on Monday morning — until the office coffee machine starts giving him life advice.',
      fr: 'Lukas est très fatigué lundi matin — jusqu’à ce que la machine à café du bureau lui donne des conseils.',
      ar: 'لوكاس نعسان جداً صباح الإثنين — حتى تبدأ آلة القهوة في المكتب بإعطائه نصائح في الحياة.',
    },
    durationLabel: '01:15',
    durationSeconds: 75,
    narrator: 'Lukas & Anna (Slow A1 German)',
    tags: ['A1', 'Humor', 'Morning', 'Food & Drink'],
    transcript: [
      {
        id: 'line-1',
        speaker: 'Erzählerin',
        startSec: 0,
        endSec: 7,
        de: 'Es ist Montagmorgen. Es ist sieben Uhr und Lukas ist sehr müde.',
        translations: {
          en: 'It is Monday morning. It is seven o’clock and Lukas is very tired.',
          fr: 'C’est lundi matin. Il est sept heures et Lukas est très fatigué.',
          ar: 'إنه صباح يوم الإثنين. الساعة السابعة ولوكاس متعب جداً.',
        },
        note: {
          en: 'Tip: "Es ist sieben Uhr" is how you tell the exact hour in German.',
          fr: 'Astuce : « Es ist sieben Uhr » sert à dire l’heure pile en allemand.',
          ar: 'معلومة: نستخدم "Es ist sieben Uhr" لقول الساعة السابعة تماماً بالألمانية.',
        },
      },
      {
        id: 'line-2',
        speaker: 'Lukas',
        startSec: 7,
        endSec: 13,
        de: 'Oh nein, Montag! Ich brauche sofort einen großen Kaffee.',
        translations: {
          en: 'Oh no, Monday! I need a big coffee right away.',
          fr: 'Oh non, lundi ! J’ai tout de suite besoin d’un grand café.',
          ar: 'أوه لا، الإثنين! أحتاج إلى قهوة كبيرة فوراً.',
        },
        note: {
          en: 'Notice "einen großen Kaffee": "brauchen" takes the accusative case, so "ein" becomes "einen" for masculine nouns (der Kaffee).',
          fr: 'Remarquez « einen großen Kaffee » : « brauchen » exige l’accusatif, donc « ein » devient « einen » au masculin.',
          ar: 'لاحظ "einen großen Kaffee": الفعل "brauchen" يأخذ حالة النصب (Akkusativ)، فيتحول "ein" إلى "einen" مع المذكر.',
        },
      },
      {
        id: 'line-3',
        speaker: 'Erzählerin',
        startSec: 13,
        endSec: 20,
        de: 'Lukas geht in die Küche und drückt den grünen Knopf am Kaffeeautomaten.',
        translations: {
          en: 'Lukas walks into the kitchen and presses the green button on the coffee machine.',
          fr: 'Lukas va dans la cuisine et appuie sur le bouton vert de la machine à café.',
          ar: 'يذهب لوكاس إلى المطبخ ويضغط على الزر الأخضر في آلة القهوة.',
        },
      },
      {
        id: 'line-4',
        speaker: 'Kaffeeautomat',
        startSec: 20,
        endSec: 27,
        de: 'Guten Morgen, Lukas! Du siehst heute aber schrecklich aus.',
        translations: {
          en: 'Good morning, Lukas! You look terrible today, though.',
          fr: 'Bonjour, Lukas ! Tu as vraiment l’air terrible aujourd’hui.',
          ar: 'صباح الخير يا لوكاس! تبدو فظيعاً اليوم حقاً.',
        },
        note: {
          en: '"aussehen" is a separable verb: "Du siehst ... aus" (you look / appear).',
          fr: '« aussehen » est un verbe à particule séparable : « Du siehst ... aus » (tu as l’air).',
          ar: 'الفعل "aussehen" فعل منفصل: ينقسم إلى "siehst ... aus" بمعنى "تبدو".',
        },
      },
      {
        id: 'line-5',
        speaker: 'Lukas',
        startSec: 27,
        endSec: 34,
        de: 'Was?! Wer spricht da? Kann die Maschine etwa sprechen?',
        translations: {
          en: 'What?! Who is speaking there? Can the machine actually talk?',
          fr: 'Quoi ?! Qui parle là ? Est-ce que la machine sait parler ?',
          ar: 'ماذا؟! من يتحدث هناك؟ هل تستطيع الآلة التحدث حقاً؟',
        },
      },
      {
        id: 'line-6',
        speaker: 'Kaffeeautomat',
        startSec: 34,
        endSec: 42,
        de: 'Natürlich! Ich bin ein moderner Automat. Aber sag mal: schläfst du überhaupt?',
        translations: {
          en: 'Of course! I am a modern machine. Tell me though: do you even sleep?',
          fr: 'Bien sûr ! Je suis une machine moderne. Mais dis-moi : tu dors parfois ?',
          ar: 'بالطبع! أنا آلة حديثة. لكن قل لي: هل تنام أصلاً؟',
        },
      },
      {
        id: 'line-7',
        speaker: 'Lukas',
        startSec: 42,
        endSec: 49,
        de: 'Ich habe gestern lange Fußball geschaut. Bitte mach mir einfach meinen Kaffee!',
        translations: {
          en: 'I watched football for a long time yesterday. Please just make me my coffee!',
          fr: 'J’ai regardé le football tard hier. S’il te plaît, fais-moi juste mon café !',
          ar: 'شاهدتُ كرة القدم لوقت طويل أمس. من فضلك اصنع لي قهوتي فقط!',
        },
      },
      {
        id: 'line-8',
        speaker: 'Kaffeeautomat',
        startSec: 49,
        endSec: 58,
        de: 'Gut, einen Espresso mit viel Liebe. Aber ohne Zucker — du bist schon süß genug!',
        translations: {
          en: 'Okay, one espresso with lots of love. But without sugar — you are already sweet enough!',
          fr: 'D’accord, un espresso avec beaucoup d’amour. Mais sans sucre — tu es déjà assez mignon !',
          ar: 'حسناً، إسبريسو مع الكثير من الحب. لكن بدون سكر — أنت لطيف بما يكفي بالفعل!',
        },
        note: {
          en: 'Wordplay: "süß" means both "sweet" (taste) and "cute/sweet" (personality).',
          fr: 'Jeu de mots : « süß » veut dire à la fois « sucré » et « mignon/gentil ».',
          ar: 'تلاعب لطيف بالكلمات: "süß" تعني "حلو المذاق" وكذلك "لطيف".',
        },
      },
      {
        id: 'line-9',
        speaker: 'Erzählerin',
        startSec: 58,
        endSec: 67,
        de: 'Lukas lacht laut. Plötzlich steht sein Kollege Tom hinter der Tür mit einem Mikrofon.',
        translations: {
          en: 'Lukas laughs out loud. Suddenly his colleague Tom is standing behind the door with a microphone.',
          fr: 'Lukas rit aux éclats. Soudain, son collègue Tom se tient derrière la porte avec un micro.',
          ar: 'يضحك لوكاس بصوت عالٍ. وفجأة يقف زميله توم خلف الباب ومعه ميكروفون.',
        },
      },
      {
        id: 'line-10',
        speaker: 'Tom',
        startSec: 67,
        endSec: 75,
        de: 'Haha, guten Morgen, Lukas! Jetzt bist du bestimmt wach, oder?',
        translations: {
          en: 'Haha, good morning, Lukas! Now you are definitely awake, right?',
          fr: 'Haha, bonjour Lukas ! Maintenant tu es sûrement réveillé, non ?',
          ar: 'هاها، صباح الخير يا لوكاس! الآن أصبحتَ مستيقظاً بالتأكيد، أليس كذلك؟',
        },
      },
    ],
    vocabulary: [
      {
        word: 'Kaffeeautomat',
        article: 'der',
        partOfSpeech: 'Noun (m.)',
        plural: 'die Kaffeeautomaten',
        translations: {
          en: 'coffee machine / vending machine',
          fr: 'machine à café',
          ar: 'آلة القهوة',
        },
        exampleDe: 'Der Kaffeeautomat steht in der Küche.',
      },
      {
        word: 'müde',
        partOfSpeech: 'Adjective',
        translations: {
          en: 'tired / sleepy',
          fr: 'fatigué(e)',
          ar: 'متعب / نعسان',
        },
        exampleDe: 'Am Montag bin ich immer müde.',
      },
      {
        word: 'drücken',
        partOfSpeech: 'Verb',
        translations: {
          en: 'to press / push',
          fr: 'appuyer (sur)',
          ar: 'يضغط',
        },
        exampleDe: 'Bitte drücken Sie den grünen Knopf.',
      },
      {
        word: 'Knopf',
        article: 'der',
        partOfSpeech: 'Noun (m.)',
        plural: 'die Knöpfe',
        translations: {
          en: 'button',
          fr: 'bouton',
          ar: 'زر',
        },
        exampleDe: 'Dieser Knopf ist für Espresso.',
      },
      {
        word: 'sprechen',
        partOfSpeech: 'Verb',
        translations: {
          en: 'to speak / talk',
          fr: 'parler',
          ar: 'يتحدث',
        },
        exampleDe: 'Ich spreche ein bisschen Deutsch.',
      },
      {
        word: 'Zucker',
        article: 'der',
        partOfSpeech: 'Noun (m.)',
        translations: {
          en: 'sugar',
          fr: 'sucre',
          ar: 'سكر',
        },
        exampleDe: 'Ich trinke meinen Kaffee ohne Zucker.',
      },
      {
        word: 'lachen',
        partOfSpeech: 'Verb',
        translations: {
          en: 'to laugh',
          fr: 'rire',
          ar: 'يضحك',
        },
        exampleDe: 'Wir lachen viel zusammen.',
      },
      {
        word: 'wach',
        partOfSpeech: 'Adjective',
        translations: {
          en: 'awake',
          fr: 'réveillé(e)',
          ar: 'مستيقظ',
        },
        exampleDe: 'Nach dem Kaffee bin ich endlich wach.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: {
          en: 'What time is it at the beginning of the story?',
          fr: 'Quelle heure est-il au début de l’histoire ?',
          ar: 'كم الساعة في بداية القصة؟',
        },
        options: [
          { en: '6:00 AM', fr: '6 h 00', ar: 'السادسة صباحاً' },
          { en: '7:00 AM', fr: '7 h 00', ar: 'السابعة صباحاً' },
          { en: '9:00 AM', fr: '9 h 00', ar: 'التاسعة صباحاً' },
        ],
        correctIndex: 1,
        explanation: {
          en: 'The narrator says: "Es ist sieben Uhr" (It is seven o’clock).',
          fr: 'La narratrice dit : « Es ist sieben Uhr » (Il est sept heures).',
          ar: 'الراوية تقول: "Es ist sieben Uhr" أي الساعة السابعة.',
        },
      },
      {
        id: 'q2',
        question: {
          en: 'Why was Lukas so tired on Monday morning?',
          fr: 'Pourquoi Lukas était-il si fatigué lundi matin ?',
          ar: 'لماذا كان لوكاس متعباً جداً صباح الإثنين؟',
        },
        options: [
          {
            en: 'He watched football for a long time yesterday.',
            fr: 'Il a regardé le football tard hier.',
            ar: 'شاهد كرة القدم لوقت طويل أمس.',
          },
          {
            en: 'He walked to Berlin.',
            fr: 'Il a marché jusqu’à Berlin.',
            ar: 'مشى إلى برلين.',
          },
          {
            en: 'He drank too much tea.',
            fr: 'Il a bu trop de thé.',
            ar: 'شرب الكثير من الشاي.',
          },
        ],
        correctIndex: 0,
        explanation: {
          en: 'Lukas admits: "Ich habe gestern lange Fußball geschaut."',
          fr: 'Lukas avoue : « Ich habe gestern lange Fußball geschaut. »',
          ar: 'يعترف لوكاس: "Ich habe gestern lange Fußball geschaut."',
        },
      },
      {
        id: 'q3',
        question: {
          en: 'Who was actually talking through the coffee machine?',
          fr: 'Qui parlait réellement à travers la machine à café ?',
          ar: 'من كان يتحدث فعلياً من خلال آلة القهوة؟',
        },
        options: [
          {
            en: 'A robot from Munich',
            fr: 'Un robot de Munich',
            ar: 'روبوت من ميونخ',
          },
          {
            en: 'His colleague Tom with a microphone',
            fr: 'Son collègue Tom avec un microphone',
            ar: 'زميله توم بميكروفون',
          },
          {
            en: 'His boss',
            fr: 'Son patron',
            ar: 'مديره في العمل',
          },
        ],
        correctIndex: 1,
        explanation: {
          en: 'Tom was standing behind the door with a microphone playing a prank on Lukas!',
          fr: 'Tom se cachait derrière la porte avec un micro pour faire une blague à Lukas !',
          ar: 'كان توم يقف خلف الباب مع ميكروفون ليمزح مع لوكاس!',
        },
      },
    ],
  },
];

export function pickLocale(locale: string): SupportedLocale {
  if (locale === 'fr' || locale === 'ar') return locale;
  return 'en';
}

export function getLevelMeta(levelParam: string): GermanLevel | undefined {
  const normalized = levelParam.toUpperCase();
  return GERMAN_LEVELS.find((l) => l.code === normalized);
}

export function getTopicsForLevel(levelParam: string): PodcastTopic[] {
  const normalized = levelParam.toUpperCase();
  return GERMAN_PODCAST_TOPICS.filter((t) => t.level === normalized);
}

export function getTopicMeta(levelParam: string, topicSlug: string): PodcastTopic | undefined {
  const normalizedLevel = levelParam.toUpperCase();
  const normalizedTopic = topicSlug.toLowerCase();
  return GERMAN_PODCAST_TOPICS.find(
    (t) => t.level === normalizedLevel && t.slug === normalizedTopic
  );
}

export function getEpisodesForTopic(levelParam: string, topicSlug: string): PodcastEpisode[] {
  const normalizedLevel = levelParam.toUpperCase();
  const normalizedTopic = topicSlug.toLowerCase();
  return GERMAN_PODCAST_EPISODES.filter(
    (e) => e.level === normalizedLevel && e.topic === normalizedTopic
  );
}

export function getEpisode(
  levelParam: string,
  topicSlug: string,
  slug: string
): PodcastEpisode | undefined {
  const normalizedLevel = levelParam.toUpperCase();
  const normalizedTopic = topicSlug.toLowerCase();
  const normalizedSlug = slug.toLowerCase();
  return GERMAN_PODCAST_EPISODES.find(
    (e) =>
      e.level === normalizedLevel &&
      e.topic === normalizedTopic &&
      e.slug.toLowerCase() === normalizedSlug
  );
}
