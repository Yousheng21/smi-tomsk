'use client';

import { Box, Button, Container, List, ListItemButton, Stack, Typography } from '@mui/material';
import { IconLogo } from './icons/Icons';
import MobileToolsMenu, { socialLinks, tools } from './MobileToolsMenu';
import FmdGoodOutlinedIcon from '@mui/icons-material/FmdGoodOutlined';
import SearchModal from './SearchModal';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useAppStore } from '@/store/appStore';
import FilterModal from './FilterModal';
import { filters } from '@/constants/constants';

export const Header = () => {
  const pathName = usePathname();
  const router = useRouter();
  const { filter } = useAppStore();

  const [open, setOpen] = useState(false);

  const currentFilter = filters.filter((i) => i.id === filter)[0];
  console.log(filter);

  return (
    <Container style={{ padding: 0 }} maxWidth="xl" sx={{ p: 0 }}>
      <Box
        component={'header'}
        sx={{ py: { xs: '26px', lg: '20px' }, mb: { xs: '10px', lg: '80px' }, pr: '16px' }}
      >
        <Stack
          direction={'row'}
          spacing={2}
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Suspense fallback={null}>
            <MobileToolsMenu />
          </Suspense>

          <Link style={{ flex: 0.5 }} href="/">
            <Stack
              direction={'row'}
              spacing={1}
              sx={{
                alignItems: 'center',
                justifyContent: { xs: 'center', md: 'start' },
              }}
            >
              <IconLogo />
              <Typography
                variant="body1"
                sx={{
                  color: '#000',
                  fontSize: { xs: 12, md: 26 },
                  whiteSpace: 'nowrap',
                  WebkitLineClamp: 1,
                  '@media (min-width: 400px)': {
                    fontSize: 20,
                  },
                }}
              >
                <b>Сердце Сибири</b> Медиа
              </Typography>
            </Stack>
          </Link>
          <List
            sx={{ display: { xs: 'none', md: 'flex' }, gap: '10px', flex: 1, width: '100%', m: 0 }}
          >
            {tools.slice(1).map((tool) => (
              <ListItemButton
                key={tool.href}
                onClick={() => router.push(tool.href)}
                sx={{
                  mx: 0,
                  borderRadius: 2,
                  px: '10px',
                  maxWidth: 158,
                  justifyContent: 'center',
                  backgroundColor: pathName === tool.href ? 'var(--green-50)' : 'transparent',
                }}
              >
                <Typography
                  align="center"
                  sx={{
                    fontSize: '13px',
                    fontWeight: 600,
                    color: pathName === tool.href ? 'var(--green-700)' : 'black',
                  }}
                >
                  {tool.title}
                </Typography>
              </ListItemButton>
            ))}
          </List>
          <Stack
            direction={'row'}
            spacing={1}
            sx={{ flex: { xs: 0.1, lg: 0.8 }, justifyContent: 'flex-end' }}
          >
            <Stack
              direction={'row'}
              spacing={0.1}
              sx={{
                display: { xs: 'none', lg: 'flex' },
                borderRight: '1px solid #0D0D0D1A',
                mr: 2,
                pr: 2,
              }}
            >
              {socialLinks.map((link, index) => (
                <Button
                  LinkComponent={'a'}
                  href={link.href}
                  target="_blank"
                  className="btnSocialHeader"
                  sx={{ py: 1, px: 0, ':hover': {}, minWidth: '40px' }}
                  key={index}
                >
                  {link.icon}
                </Button>
              ))}
            </Stack>

            <SearchModal
              onSearch={(query) => {
                console.log('Поисковый запрос:', query);
              }}
            />

            <Button
              onClick={() => setOpen(true)}
              sx={{
                backgroundColor: 'primary.main',
                borderRadius: '50px',
                py: '12px',
                px: '16px',
                justifyContent: 'center',
                display: { xs: 'none', lg: 'flex' },
                flexDirection: 'column',
                // ':hover': {
                //   boxShadow: '0 4px 16px rgba(0,0,0,0.6)',
                // },
              }}
            >
              <Stack direction={'row'} spacing={0.5}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                  <FmdGoodOutlinedIcon sx={{ fill: 'white', width: 14, height: 20 }} />
                </Box>
                <Stack>
                  <Typography sx={{ fontSize: '13px', fontWeight: 600 }} color="textSecondary">
                    {currentFilter.title}
                  </Typography>
                  <Typography sx={{ fontSize: '10px', fontWeight: 400 }} color="textSecondary">
                    {currentFilter.region}
                  </Typography>
                </Stack>
              </Stack>
            </Button>
          </Stack>
        </Stack>
      </Box>

      <FilterModal open={open} onClose={() => setOpen(false)} />
    </Container>
  );
};
