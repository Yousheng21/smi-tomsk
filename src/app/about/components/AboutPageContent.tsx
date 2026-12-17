'use client';

import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import TelegramIcon from '@mui/icons-material/Telegram';
import { Box, Button, Container, Typography } from '@mui/material';
import styles from '../about.module.css';
import { IconSocialMax, IconSocialOK, IconSocialTg, IconSocialVK } from '@/components/icons/Icons';
import NewsDialog from '@/app/cooperation/components/NewsDialog';
import { useState } from 'react';
import Link from 'next/link';
import { useAppStore } from '@/store/appStore';

type Social = 'site' | 'vk' | 'ok' | 'telegram';

const publications = [
  {
    district: 'Томский район',
    title: '«Томское предместье»',
    description: 'Газета, которая держит руку на пульсе событий Томского района.',
    href: '/',
    variant: 'light',
    filter: 2,
  },
  {
    district: 'Верхнекетский район',
    title: '«Заря Севера»',
    description: 'Издание, рассказывающее о жизни, людях и ключевых новостях Верхнекетского района',
    href: '/',
    variant: 'mint',
    filter: 3,
  },
];

const communities: {
  eyebrow: string;
  title: string;
  description: string;
  active?: boolean;
}[] = [
  {
    eyebrow: 'Для жителей Томского района:',
    title: '«Томское предместье»',
    description:
      'Подписывайтесь на социальные сети газеты, чтобы первыми узнавать о событиях внутри района.',
  },
  {
    eyebrow: 'Для жителей Верхнекетского района',
    title: '«Заря Севера»',
    description: 'Читайте паблики газеты, где собраны все самые важные новости района.',
  },
  {
    eyebrow: 'Для тех, кто хочет знать всё',
    title: '«Сердце Сибири»',
    description:
      'Получайте сводки, аналитику и главные новости Томской области в одной ленте, чтобы видеть масштабную картину.',
  },
];

function SocialLinks({ active = false }: { active?: boolean }) {
  const socials: { type: Social; label: string; href: string }[] = [
    { type: 'site', label: 'Сайт', href: '#' },
    { type: 'vk', label: 'ВКонтакте', href: '#' },
    { type: 'ok', label: 'Одноклассники', href: '#' },
    { type: 'telegram', label: 'Telegram', href: '#' },
  ];

  return (
    <div className={styles.socials}>
      {socials.map((social) => (
        <a
          key={social.type}
          href={social.href}
          aria-label={social.label}
          className={`${styles.social} ${
            active && social.type === 'site' ? styles.socialActive : ''
          }`}
        >
          {social.type === 'site' ? (
            <IconSocialMax fill="white" />
          ) : social.type === 'vk' ? (
            <IconSocialVK fill="white" />
          ) : social.type === 'ok' ? (
            <IconSocialOK fill="white" />
          ) : (
            <IconSocialTg fill="white" />
          )}
        </a>
      ))}
    </div>
  );
}

export default function AboutPageContent() {
  const { setFilter } = useAppStore();

  const [open, setOpen] = useState(false);

  return (
    <Box component="main" className={styles.page}>
      <Container maxWidth={false} className={styles.container}>
        <section className={styles.intro}>
          <Typography component="h1" className={styles.introTitle}>
            О проекте «Сердце Сибири»
          </Typography>
          <Typography className={styles.introText}>
            Добро пожаловать на информационный портал «Сердце Сибири» – единую цифровую платформу,
            объединяющую главных свидетелей и летописцев жизни городов и районов Томской области.
            Наш сайт зарегистрирован как официальное сетевое издание (СМИ), предоставляющее
            читателям проверенную, оперативную и социально значимую информацию.
          </Typography>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeading}>
            <Typography component="h2" className={styles.sectionTitle}>
              Наши издания
            </Typography>
            <Typography className={styles.sectionDescription}>
              Мы объединили многолетний опыт и доверие аудитории двух знаковых печатных изданий:
            </Typography>
          </div>

          <div className={styles.publicationGrid}>
            {publications.map((publication) => (
              <article key={publication.title} className={`${styles.publicationCard}`}>
                <div className={styles.cardTopline}>
                  <span className={styles.district}>
                    <PlaceOutlinedIcon sx={{ fontSize: 17 }} />
                    {publication.district}
                  </span>
                  <Link
                    className={styles.roundArrow}
                    href={publication.href}
                    aria-label={`Перейти: ${publication.title}`}
                    onClick={() => setFilter(publication.filter)}
                  >
                    <ArrowForwardIcon sx={{ fontSize: 21 }} />
                  </Link>
                </div>
                <Typography component="h3" className={styles.cardTitle}>
                  {publication.title}
                </Typography>
                <Typography className={styles.cardText}>{publication.description}</Typography>
                <Link
                  onClick={() => setFilter(publication.filter)}
                  className={styles.textLink}
                  href={publication.href}
                >
                  Перейти к изданию
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeading}>
            <Typography component="h2" className={styles.sectionTitle}>
              Будьте в курсе так, как удобно вам!
            </Typography>
            <Typography className={styles.sectionDescription}>
              Мы стремимся быть ближе к каждому читателю, поэтому развиваем локальные цифровые
              сообщества. Выбирайте то, что интересно именно вам.
            </Typography>
          </div>

          <div className={styles.communityGrid}>
            {communities.map((community) => (
              <article className={styles.communityCard} key={community.title}>
                <Typography className={styles.eyebrow}>{community.eyebrow}</Typography>
                <Typography component="h3" className={styles.communityTitle}>
                  {community.title}
                </Typography>
                <Typography className={styles.communityText}>{community.description}</Typography>
                <SocialLinks active={community.active} />
              </article>
            ))}
          </div>
        </section>

        <section className={styles.supportSection}>
          <div className={styles.supportHeading}>
            <Typography component="h2" className={styles.supportTitle}>
              Помогаем вашему делу и поддерживаем
              <br className={styles.desktopBreak} /> в важные моменты
            </Typography>
            <Typography className={styles.supportDescription}>
              Наш медиахолдинг помогает быть ближе в самые разные моменты жизни.
            </Typography>
          </div>

          <div className={styles.supportGrid}>
            <article className={styles.supportCard}>
              <Typography component="h3" className={styles.supportCardTitle}>
                Для читателей
              </Typography>
              <Typography className={styles.supportCardText}>
                У нас вы можете поздравить родных с праздником, опубликовать частное объявление или
                выразить соболезнования и почтить память близких.
              </Typography>
              <Button className={styles.greenButton} href="/cooperation">
                Разместить объявление
              </Button>
            </article>
            <article className={styles.supportCard}>
              <Typography component="h3" className={styles.supportCardTitle}>
                Для бизнеса
              </Typography>
              <Typography className={styles.supportCardText}>
                Мы предлагаем размещение рекламы и публикацию коммерческих объявлений на наших
                площадках. Расскажите о ваших товарах и услугах целевой аудитории и привлекайте
                новых клиентов уже сегодня.
              </Typography>
              <Button className={styles.greenButton} href="/cooperation">
                Разместить объявление
              </Button>
            </article>
          </div>
        </section>

        <section className={styles.newsCta}>
          <div>
            <Typography component="h2" className={styles.newsCtaTitle}>
              Есть новость, которой хотите поделиться?
            </Typography>
            <Typography className={styles.newsCtaText}>
              Расскажите редакции о важном событии, интересном человеке
              <br className={styles.desktopBreak} /> или истории из жизни вашего района.
            </Typography>
          </div>
          <Button onClick={() => setOpen(true)} className={styles.whiteButton}>
            Предложить новость
          </Button>
        </section>
      </Container>

      <NewsDialog open={open} onClose={() => setOpen(false)} />
    </Box>
  );
}
