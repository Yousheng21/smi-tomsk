import { Suspense } from 'react';
import CooperationPage from './components/CooperationPage';
import { Header } from '@/components/Header';
import { Container } from '@mui/material';
import { Footer } from '@/components/Footer';

export const metadata = {
  title: 'Сотрудничество — Сердце Сибири Медиа',
  description:
    'Размещение поздравлений, объявлений, рекламы и баннеров в изданиях «Сердце Сибири Медиа».',
};

export default function Page() {
  return (
    <>
      <Suspense fallback={null}>
        <Header />
      </Suspense>
      <Container style={{ padding: 0 }} maxWidth="xl" sx={{ p: 0 }}>
        <CooperationPage />
      </Container>
      <Footer />
    </>
  );
}
