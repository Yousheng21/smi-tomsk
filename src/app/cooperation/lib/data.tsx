import { IconAd, IconCondolence, IconDoc, IconGift, IconMap } from '@/components/icons/Icons';
import { JSX } from 'react/jsx-runtime';

export type Service = {
  id: string;
  title: string;
  description: string;
  limit: number;
  rate?: number;
  areaRates?: { front: number; regular: number };
  printOnly?: boolean;
  icon: JSX.Element;
};

export const services: Service[] = [
  {
    id: 'greeting',
    title: 'Поздравления',
    description:
      'Праздничные обращения, стихи и памятные слова к юбилеям, профессиональным и личным датам. Можно приложить одну фотографию.',
    limit: 300,
    rate: 350,
    icon: <IconGift />,
  },
  {
    id: 'advertising',
    title: 'Реклама',
    description:
      'Коммерческие публикации для бизнеса, предпринимателей и самозанятых. Текстово-графические модули, статьи и баннеры.',
    limit: 4000,
    areaRates: { front: 70, regular: 40 },
    icon: <IconAd />,
  },
  {
    id: 'condolence',
    title: 'Соболезнования',
    description: 'Короткие официальные или личные слова поддержки и сочувствия родным и близким.',
    limit: 300,
    rate: 350,
    icon: <IconCondolence />,
  },
  {
    id: 'obituary',
    title: 'Некрологи',
    description:
      'Извещения о кончине с жизнеописанием. Можно разместить текст или добавить портрет в траурной рамке.',
    limit: 1000,
    rate: 500,
    icon: <IconCondolence />,
  },
  {
    id: 'classified',
    title: 'Частные объявления',
    description:
      'Некоммерческие объявления от частных лиц о покупке, продаже, аренде, поиске вещей, вакансиях и услугах.',
    limit: 300,
    rate: 500,
    areaRates: { front: 40, regular: 35 },
    icon: <IconDoc />,
  },
  {
    id: 'land',
    title: 'Земельные извещения',
    description: 'Извещения о согласовании границ участков, собраниях дольщиков и выделении паёв.',
    limit: 6000,
    rate: 5000,
    printOnly: true,
    icon: <IconMap />,
  },
  {
    id: 'lost',
    title: 'Объявления об утере аттестата',
    description:
      'Объявления о признании недействительными утерянных аттестатов и дипломов для их восстановления.',
    limit: 300,
    rate: 750,
    printOnly: true,
    icon: <IconDoc />,
  },
];

export const channels = [
  { id: 'web', name: 'Сайт «Сердце Сибири»', type: 'Онлайн' },
  { id: 'predmestye', name: '«Томское предместье»', type: 'Газета · Томский район' },
  { id: 'zarya', name: '«Заря Севера»', type: 'Газета · Верхнекетский район' },
] as const;

export const bannerSlots = [
  ['Главная', 875, 312, 2500],
  ['Главная', 418, 312, 1500],
  ['Главная', 411, 312, 1500],
  ['Главная', 1353, 312, 3500],
  ['Новости', 411, 312, 1500],
  ['О людях', 416, 312, 1200],
  ['О людях', 873, 312, 1200],
  ['На досуге', 418, 312, 1000],
  ['На досуге', 875, 312, 1000],
  ['Видео', 875, 312, 1000],
  ['Видео', 418, 312, 1000],
] as const;

export const bannerDesigns = [
  { id: 'ready', name: 'У меня есть готовый макет', rate: 0 },
  { id: 'assembly', name: 'Нужна простая сборка дизайнером', rate: 500 },
  { id: 'custom', name: 'Нужна разработка с нуля', rate: 1000 },
] as const;
