import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Container } from '@mui/material';
import { Suspense } from 'react';
import AboutPageContent from './components/AboutPageContent';

export default function Page() {
  return (
    <>
      <Suspense fallback={null}>
        <Header />
      </Suspense>
      <Container style={{ padding: 0 }} maxWidth="xl" sx={{ p: 0 }}>
        <AboutPageContent />
      </Container>
      <Footer />
    </>
  );
}
