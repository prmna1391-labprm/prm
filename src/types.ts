export type ScreenId =
  | 'welcome'
  | 'home'
  | 'lesson'
  | 'glossary'
  | 'quiz'
  | 'library'
  | 'profile';

export type LessonViewMode = 'detail' | 'directory' | 'devices' | 'grammar';

export type LessonTabId = 'text' | 'meaning' | 'vocab' | 'device' | 'talk' | 'quiz';

export type LibraryCategoryId =
  | 'poetry_forms'
  | 'history'
  | 'grammar_roles'
  | 'devices'
  | 'works'
  | 'stories_proverbs';

export type QuizModeId = 'daily' | 'chapter' | 'final' | 'exam' | 'lesson' | 'descriptive';

export interface ChapterInfo {
  num: number;
  title: string;
  desc: string;
}

export interface LessonTextBlock {
  t: 'poem' | 'prose';
  label?: string;
  lines: string[];
}

export interface LessonMeaningPair {
  verse: string;
  meaning: string;
}

export interface LessonVocabItem {
  w: string;
  m: string;
  hard: boolean;
}

export interface LessonQuizQuestion {
  q: string;
  options: string[];
  answer: number;
  explain: string;
  lesson?: string;
  topic?: string;
  src?: string;
}

export interface TextbookLesson {
  id: string;
  num: number;
  title: string;
  chapter: number;
  type: string;
  form: string;
  author: string;
  kind?: 'ستایش' | 'نیایش';
  intro: string;
  text: LessonTextBlock[];
  meaning: LessonMeaningPair[];
  vocab: LessonVocabItem[];
  device: {
    name: string;
    desc: string;
    example: string;
  };
  grammar: {
    name: string;
    desc: string;
    example: string;
  };
  spelling: string;
  lit?: string;
  quiz: LessonQuizQuestion[];
  talk?: string[];
}

export interface GlossaryEntry {
  w: string;
  m: string;
  hard: boolean;
  lesson: string;
  lessonId: string;
  num: number;
  syn?: string;
  ant?: string;
  family?: string;
  example?: string;
}

export interface LiteraryDevice {
  name: string;
  desc: string;
  example: string;
  exercise: string;
}

export interface GrammarCard {
  title: string;
  body: string;
  example: string;
}

export interface ExamQuestion {
  q: string;
  options: string[];
  answer: number;
  explain: string;
  topic: string;
  src: string;
  descriptivePrompt?: string;
  descriptiveAnswer?: string;
}

export interface LibraryEntry {
  title: string;
  tag?: string;
  body: string;
}

export interface LibraryCategory {
  id: LibraryCategoryId;
  title: string;
  subtitle: string;
  desc: string;
  image: string;
  alt: string;
  items: LibraryEntry[];
}

export interface DailyGem {
  badge: string;
  quote: string;
  source: string;
  explanation: string;
}

export interface LevelDefinition {
  name: string;
  xp: number;
}

export interface MissionDefinition {
  id: 'm1' | 'm2' | 'm3';
  text: string;
  xp: number;
}

export interface LessonProgressEntry {
  read: boolean;
  quiz: number;
  quizDone: boolean;
}

export interface QuizHistoryRecord {
  id: string;
  title: string;
  meta: string;
  percent: number;
  total: number;
  date: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  targetScreen?: ScreenId;
}
