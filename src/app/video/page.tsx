'use client';

import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Box, Container, Typography } from '@mui/material';
import VideoScreenList from './components/VideoScreenList';
import { Suspense } from 'react';

export default function VideoPage() {
  return (
    <>
      <Suspense fallback={null}>
        <Header />
      </Suspense>
      <Container style={{ padding: 0 }} maxWidth="xl" sx={{ p: 0 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: '32px',
            alignItems: 'center',
            px: { xs: 2, xl: 0 },
            pb: { xs: '20px', lg: '72px' },
          }}
        >
          <Typography align="center" sx={{ fontSize: 36, fontWeight: 700, color: '#0D0D0D' }}>
            Видео
          </Typography>
          <Typography align="center" sx={{ maxWidth: 967, fontSize: '20px', fontWeight: 500 }}>
            Визуальная хроника жизни Томской области, репортажи с мест событий и видеоинтервью с
            интересными спикерами.
          </Typography>

          <VideoScreenList />
        </Box>
      </Container>
      <Footer />
    </>
  );
}
