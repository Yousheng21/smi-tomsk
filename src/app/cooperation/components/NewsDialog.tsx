'use client';

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';

const MAX_FILES = 3;
const IMAGE_MAX_SIZE = 10 * 1024 * 1024;
const VIDEO_MAX_SIZE = 100 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'mp4'];

type NewsDialogProps = {
  open: boolean;
  onClose: () => void;
};

type FormValues = {
  name: string;
  phone: string;
  email: string;
  story: string;
  captcha: string;
};

const initialValues: FormValues = {
  name: '',
  phone: '',
  email: '',
  story: '',
  captcha: '',
};

export const emailValid = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
export const phoneValid = (value: string) =>
  /^\+?[\d\s().-]+$/.test(value.trim()) && /^\d{10,15}$/.test(value.replace(/\D/g, ''));
const extension = (file: File) => file.name.split('.').pop()?.toLowerCase() ?? '';

function inspectVideo(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const url = URL.createObjectURL(file);
    const timeout = window.setTimeout(() => finish(new Error('не удалось прочитать файл')), 8000);

    function finish(error?: Error, duration?: number) {
      window.clearTimeout(timeout);
      URL.revokeObjectURL(url);
      if (error) reject(error);
      else resolve(duration ?? 0);
    }

    video.preload = 'metadata';
    video.onloadedmetadata = () => finish(undefined, video.duration);
    video.onerror = () => finish(new Error('не удалось прочитать файл'));
    video.src = url;
  });
}

export default function NewsDialog({ open, onClose }: NewsDialogProps) {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [files, setFiles] = useState<File[]>([]);
  const [captcha, setCaptcha] = useState({ question: '', answer: 0 });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [checkingFiles, setCheckingFiles] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const accept = useMemo(() => '.jpg,.jpeg,.png,.webp,.mp4', []);

  const createCaptcha = () => {
    const a = 2 + Math.floor(Math.random() * 7);
    const b = 2 + Math.floor(Math.random() * 7);
    setCaptcha({ question: `${a} + ${b} = ?`, answer: a + b });
  };

  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValues(initialValues);
    setFiles([]);
    setError('');
    setSuccess(false);
    setCheckingFiles(false);
    createCaptcha();
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [open]);

  const updateValue =
    (field: keyof FormValues) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((current) => ({ ...current, [field]: event.target.value }));
    };

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (!selected.length) return;

    setCheckingFiles(true);
    setError('');
    const nextFiles = [...files];
    const issues: string[] = [];

    for (const file of selected) {
      const ext = extension(file);
      const maxSize = ext === 'mp4' ? VIDEO_MAX_SIZE : IMAGE_MAX_SIZE;

      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        issues.push(`${file.name} — неподходящий формат.`);
        continue;
      }
      if (!file.size || file.size > maxSize) {
        issues.push(`${file.name} — допустимый размер до ${ext === 'mp4' ? 100 : 10} МБ.`);
        continue;
      }
      if (
        nextFiles.some(
          (item) =>
            item.name === file.name &&
            item.size === file.size &&
            item.lastModified === file.lastModified,
        )
      ) {
        continue;
      }
      if (nextFiles.length >= MAX_FILES) {
        issues.push(`Максимум файлов: ${MAX_FILES}.`);
        break;
      }
      if (ext === 'mp4') {
        try {
          const duration = await inspectVideo(file);
          if (!Number.isFinite(duration) || duration > 120) {
            issues.push(`${file.name} — видео должно длиться не более 2 минут.`);
            continue;
          }
        } catch {
          issues.push(`${file.name} — не удалось прочитать файл.`);
          continue;
        }
      }
      nextFiles.push(file);
    }

    setFiles(nextFiles);
    if (issues.length) setError(issues.join(' '));
    setCheckingFiles(false);
  };

  const removeFile = (index: number) => {
    setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index));
    setError('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    let message = '';

    if (!values.name.trim()) message = 'Укажите ваше имя.';
    else if (
      (!values.phone.trim() && !values.email.trim()) ||
      (values.phone.trim() && !phoneValid(values.phone)) ||
      (values.email.trim() && !emailValid(values.email))
    ) {
      message = 'Укажите корректный телефон или email.';
    } else if (!values.story.trim()) message = 'Расскажите, что произошло.';
    else if (Number(values.captcha) !== captcha.answer)
      message = 'Проверьте ответ на контрольный вопрос.';

    setError(message);
    if (message) return;

    // В исходном HTML отправка демонстрационная: данные не передаются в редакцию.
    setSuccess(true);
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="news-dialog-title"
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      //@ts-expect-error
      PaperProps={{
        sx: {
          width: '100%',
          maxWidth: 580,
          maxHeight: 'calc(100dvh - 32px)',
          m: 2,
          p: { xs: 1, sm: 1.5 },
          borderRadius: '22px',
          color: '#1a1a1a',
        },
      }}
      slotProps={{ backdrop: { sx: { backgroundColor: '#14231d75' } } }}
    >
      <DialogTitle
        id="news-dialog-title"
        sx={{ fontSize: 24, fontWeight: 800, letterSpacing: '-.04em', pr: 6, pb: 0.5 }}
      >
        Предложить новость
        <IconButton
          aria-label="Закрыть окно"
          onClick={handleClose}
          sx={{ position: 'absolute', right: 16, top: 14 }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: '8px !important' }}>
        <Typography color="text.secondary" sx={{ fontSize: '14px' }}>
          Сообщите редакции о событии. Это бесплатно.
        </Typography>

        {success ? (
          <Alert severity="success" sx={{ mt: 2 }} role="status">
            Форма заполнена. В макете новость не отправляется в редакцию.
          </Alert>
        ) : (
          <Box component="form" id="news-form" noValidate onSubmit={handleSubmit}>
            <Stack spacing={1.6} sx={{ mt: 2 }}>
              <Box>
                <Typography sx={{ pb: 1, fontSize: '14px', fontWeight: 800 }}>Имя</Typography>
                <TextField
                  name="name"
                  autoComplete="name"
                  required
                  fullWidth
                  value={values.name}
                  onChange={updateValue('name')}
                />
              </Box>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ pb: 1, fontSize: '14px', fontWeight: 800 }}>Телефон</Typography>
                  <TextField
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    fullWidth
                    value={values.phone}
                    onChange={updateValue('phone')}
                  />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ pb: 1, fontSize: '14px', fontWeight: 800 }}>Email</Typography>

                  <TextField
                    name="email"
                    type="email"
                    autoComplete="email"
                    fullWidth
                    value={values.email}
                    onChange={updateValue('email')}
                  />
                </Box>
              </Stack>
              <Typography sx={{ color: '#555d59', fontSize: '14px' }}>
                Оставьте телефон или email, чтобы редакция могла уточнить детали.
              </Typography>

              <Box>
                <Typography sx={{ pb: 1, fontSize: '14px', fontWeight: 800 }}>
                  Текст новости
                </Typography>
                <TextField
                  name="story"
                  required
                  fullWidth
                  multiline
                  minRows={5}
                  value={values.story}
                  onChange={updateValue('story')}
                />
              </Box>

              <Box sx={{ bgcolor: '#f3f4f3', borderRadius: 2, p: 2, minWidth: 0 }}>
                <Typography sx={{ fontSize: '16px', fontWeight: 800 }}>Фото или видео</Typography>
                <Typography
                  sx={{ color: '#555d59', mt: 0.5, mb: 1.25, fontWeight: 600, fontSize: '14px' }}
                >
                  До 3 файлов. Фото JPG, PNG или WebP до 10 МБ, видео MP4 до 100 МБ и до 2 минут.
                </Typography>
                <Button
                  component="label"
                  variant="contained"
                  sx={{
                    backgroundColor: '#66bb6a2a',
                    color: '#096c37',
                    borderRadius: 2,
                    fontWeight: 800,
                    boxShadow: 'none',
                    '&:hover': { bgcolor: '#dce9dfa3', boxShadow: 'none' },
                  }}
                  size="small"
                  disabled={checkingFiles}
                >
                  Выбрать файлы
                  <input
                    ref={fileInputRef}
                    hidden
                    type="file"
                    accept={accept}
                    multiple
                    onChange={handleFiles}
                  />
                </Button>
                {checkingFiles && (
                  <Typography variant="caption" sx={{ ml: 1 }}>
                    Проверяем файлы…
                  </Typography>
                )}
              </Box>

              {files.length > 0 && (
                <Stack component="ul" spacing={0.5} sx={{ listStyle: 'none', p: 0, m: 0 }}>
                  {files.map((file, index) => (
                    <Box
                      component="li"
                      key={`${file.name}-${file.size}-${file.lastModified}`}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                      }}
                    >
                      <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                        {file.name}
                      </Typography>
                      <Button
                        size="small"
                        color="success"
                        startIcon={<DeleteOutlineIcon />}
                        onClick={() => removeFile(index)}
                        sx={{ flexShrink: 0 }}
                      >
                        Удалить
                      </Button>
                    </Box>
                  ))}
                </Stack>
              )}

              <Box>
                <Typography
                  sx={{ pb: 1, fontSize: '14px', fontWeight: 800 }}
                >{`Демонстрационная проверка: ${captcha.question}`}</Typography>
                <TextField
                  name="captcha"
                  inputMode="numeric"
                  required
                  fullWidth
                  value={values.captcha}
                  onChange={updateValue('captcha')}
                />
              </Box>

              <Typography sx={{ fontSize: '13px' }} color="text.secondary">
                За передачу заведомо ложных сведений предусмотрена ответственность. Проверьте факты
                перед отправкой.
              </Typography>

              {error && (
                <Alert severity="error" role="status">
                  {error}
                </Alert>
              )}
            </Stack>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 2, pb: 1.5, pt: 1, gap: 1 }}>
        {!success && (
          <Button
            type="submit"
            form="news-form"
            variant="contained"
            disabled={checkingFiles}
            sx={{
              minHeight: 44,
              px: 2.5,
              borderRadius: 99,
              fontWeight: 800,
              bgcolor: '#0e8743',
              boxShadow: 'none',
              '&:hover': { bgcolor: '#096c37', boxShadow: 'none' },
            }}
          >
            Отправить новость
          </Button>
        )}
        <Button
          onClick={handleClose}
          variant="contained"
          sx={{
            minHeight: 44,
            px: 2.5,
            borderRadius: 99,
            boxShadow: 'none',
            fontWeight: 800,
            bgcolor: '#e9eeea',
            color: '#096c37',
            '&:hover': { bgcolor: '#dce9df', boxShadow: 'none' },
          }}
        >
          Закрыть
        </Button>
      </DialogActions>
    </Dialog>
  );
}
