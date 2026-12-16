'use client';

import { useMemo, useState } from 'react';
import { bannerDesigns, bannerSlots, channels, services } from '../lib/data';
import { calculatePrice, FormState, rub } from '../lib/pricing';
import styles from '../cooperation.module.css';
import { Box, Button, Typography } from '@mui/material';
import { IconMessageFill, IconPhoneFill } from '@/components/icons/Icons';
import NewsDialog, { emailValid, phoneValid } from './NewsDialog';

const initial: FormState = {
  service: '',
  kind: 'publication',
  customers: 'one',
  placements: {},
  slot: 0,
  weeks: 1,
  design: 'ready',
  adMaterial: 'ready',
  width: '',
  height: '',
  area: '',
  deadline: '',
  pinDays: 0,
  text: '',
};
type PaymentStatus = 'hold' | 'rework' | 'approved' | 'rejected';
type PaymentState = {
  id: string;
  total: number;
  status: PaymentStatus;
  note: string;
  editing: boolean;
};

const steps = ['Услуга', 'Размещение', 'Текст', 'Вложения', 'Контакты', 'Оплата'];

export default function CooperationPage() {
  const [form, setForm] = useState<FormState>(initial);
  const [step, setStep] = useState(0);
  const [files, setFiles] = useState<File[]>([]);
  const [contact, setContact] = useState({
    name: '',
    phone: '',
    email: '',
    policy: false,
    consent: false,
  });
  const [sent, setSent] = useState(false);
  const [open, setOpen] = useState(false);
  const [payment, setPayment] = useState<PaymentState | null>(null);
  const [moderatorNote, setModeratorNote] = useState('');

  const selected = services.find((item) => item.id === form.service);
  const isBanner = form.service === 'advertising' && form.kind === 'banner';
  const quote = useMemo(() => calculatePrice(form), [form]);
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((old) => ({ ...old, [key]: value }));
  const chooseService = (id: string) => {
    setForm({ ...initial, service: id });
    setFiles([]);
    setStep(0);
    setPayment(null);
    setModeratorNote('');
    setSent(false);
    document.getElementById('application')?.scrollIntoView({ behavior: 'smooth' });
  };
  const toggleChannel = (id: string, checked: boolean) =>
    setForm((old) => ({
      ...old,
      placements: checked
        ? { ...old.placements, [id]: { count: 1, position: 'regular' } }
        : Object.fromEntries(Object.entries(old.placements).filter(([key]) => key !== id)),
    }));
  const canNext = () => {
    if (step === 0) return Boolean(form.service);
    if (step === 1)
      return isBanner
        ? Boolean(bannerSlots[form.slot]) && form.weeks > 0
        : Object.keys(form.placements).length > 0;
    if (step === 2)
      return (
        Boolean(form.text.trim()) && (!selected || Array.from(form.text).length <= selected.limit)
      );
    if (step === 4)
      return Boolean(
        contact.name.trim() &&
        contact.phone.trim() &&
        phoneValid(contact.phone) &&
        contact.email.trim() &&
        emailValid(contact.email) &&
        contact.policy &&
        contact.consent,
      );
    return true;
  };
  const next = () => {
    if (!canNext()) return;
    if (payment?.editing && step === 3) {
      setPayment((old) => (old ? { ...old, editing: false, status: 'hold', note: '' } : old));
      setModeratorNote('');
      setStep(5);
      return;
    }
    setStep((s) => Math.min(5, s + 1));
  };
  const back = () => {
    if (step === 1) {
      set('pinDays', 0);
      set('deadline', '');
    }
    setStep((s) => Math.max(0, s - 1));
  };

  const onFiles = (list: FileList | null) => {
    if (!list) return;
    const nextFiles = Array.from(list);
    const max = isBanner
      ? 1
      : form.service === 'greeting'
        ? 1
        : form.service === 'advertising' || form.service === 'land'
          ? 4
          : 3;
    const allowed = /\.(jpe?g|png|webp|gif|mp4|pdf)$/i;
    const filtered = nextFiles.filter(
      (file) =>
        allowed.test(file.name) &&
        file.size <= (file.type === 'video/mp4' ? 100 : 10) * 1024 * 1024,
    );
    setFiles((old) => [...old, ...filtered].slice(0, max));
  };

  console.log(payment);

  return (
    <main className={styles.page}>
      <section className={styles.intro} id="top">
        <h1>Сотрудничество</h1>
        <p>
          Пространство для эффективного взаимодействия с бизнесом, авторами и жителями Томской
          области.
        </p>
      </section>

      <section className={styles.wrap} id="services">
        <div className={styles.services}>
          {services.map((item, index) => (
            <article className={styles.service} key={item.id}>
              <div className={styles.tileIcon}>{item.icon}</div>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <button type="button" onClick={() => chooseService(item.id)}>
                Оставить заявку
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className={`${styles.wrap} ${styles.application}`} id="application">
        <h2>Заявка на размещение</h2>
        <p className={styles.lead}>
          Выберите услугу, укажите, где разместить материал, и проверьте стоимость перед оплатой.
        </p>
        <div className={styles.wizard}>
          <div className={styles.wizardTop}>
            <ol className={styles.progress}>
              {steps.map((name, i) => (
                <li
                  key={name}
                  aria-current={step === i ? 'step' : undefined}
                  className={i < step ? styles.done : ''}
                >
                  <b>{i + 1}</b>
                  <span>{name}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className={styles.layout}>
            <div className={styles.panel}>
              {step < 5 && !payment && <p className={styles.stepMeta}>Шаг {step + 1} из 6</p>}
              {step === 0 && (
                <>
                  <h3>Выберите услугу</h3>
                  <p style={{ fontSize: '16px', fontWeight: 700, color: '#0D0D0D' }}>Услуга</p>
                  <div className={styles.fields}>
                    <div className={styles.optionGrid}>
                      {services.map((item) => (
                        <label className={styles.option} key={item.id}>
                          <input
                            type="radio"
                            name="service"
                            checked={form.service === item.id}
                            onChange={() => {
                              set('service', item.id);
                              set('placements', {});
                            }}
                          />
                          {item.title}
                        </label>
                      ))}
                    </div>
                    {form.service === 'advertising' && (
                      <fieldset className={styles.choiceSet}>
                        <legend>Формат рекламы</legend>
                        <div className={styles.optionGrid}>
                          <label className={styles.option}>
                            <input
                              type="radio"
                              checked={form.kind === 'publication'}
                              onChange={() => set('kind', 'publication')}
                            />
                            Публикация
                          </label>
                          <label className={styles.option}>
                            <input
                              type="radio"
                              checked={form.kind === 'banner'}
                              onChange={() => set('kind', 'banner')}
                            />
                            Баннер на сайте
                          </label>
                        </div>
                      </fieldset>
                    )}
                  </div>
                </>
              )}
              {step === 1 && (
                <>
                  <h3>Укажите параметры размещения</h3>
                  <div className={styles.fields}>
                    {isBanner ? (
                      <>
                        <label className={styles.field}>
                          Место размещения баннера
                          <select
                            value={form.slot}
                            onChange={(e) => set('slot', Number(e.target.value))}
                          >
                            {bannerSlots.map((slot, i) => (
                              <option value={i} key={i}>
                                {slot[0]} · {slot[1]} × {slot[2]} px · {rub(slot[3])}/нед.
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className={styles.field}>
                          Количество недель
                          <input
                            type="number"
                            min="1"
                            max="52"
                            value={form.weeks}
                            onChange={(e) => set('weeks', Math.max(1, Number(e.target.value)))}
                          />
                        </label>
                        <fieldset className={styles.choiceSet}>
                          <legend>Подготовка макета</legend>
                          {bannerDesigns.map((design) => (
                            <label className={styles.option} key={design.id}>
                              <input
                                type="radio"
                                checked={form.design === design.id}
                                onChange={() => set('design', design.id)}
                              />
                              {design.name} {design.rate ? `(+${rub(design.rate)})` : '(бесплатно)'}
                            </label>
                          ))}
                        </fieldset>
                      </>
                    ) : (
                      <>
                        <fieldset className={styles.choiceSet}>
                          {channels
                            .filter((channel) => !selected?.printOnly || channel.id !== 'web')
                            .map((channel) => (
                              <div className={styles.edition} key={channel.id}>
                                <label>
                                  <input
                                    type="checkbox"
                                    checked={Boolean(form.placements[channel.id])}
                                    onChange={(e) => toggleChannel(channel.id, e.target.checked)}
                                  />
                                  {channel.name}
                                </label>
                                <small>{channel.type}</small>
                                {form.placements[channel.id] && (
                                  <div className={styles.editionControls}>
                                    <label className={styles.field}>
                                      Количество выходов
                                      <input
                                        type="number"
                                        min="1"
                                        max="99"
                                        value={form.placements[channel.id].count}
                                        onChange={(e) =>
                                          setForm((old) => ({
                                            ...old,
                                            placements: {
                                              ...old.placements,
                                              [channel.id]: {
                                                ...old.placements[channel.id],
                                                count: Math.max(1, Number(e.target.value)),
                                              },
                                            },
                                          }))
                                        }
                                      />
                                    </label>
                                    {channel.id !== 'web' && selected?.areaRates && (
                                      <label className={styles.field}>
                                        Полоса
                                        <select
                                          value={form.placements[channel.id].position}
                                          onChange={(e) =>
                                            setForm((old) => ({
                                              ...old,
                                              placements: {
                                                ...old.placements,
                                                [channel.id]: {
                                                  ...old.placements[channel.id],
                                                  position: e.target.value as 'front' | 'regular',
                                                },
                                              },
                                            }))
                                          }
                                        >
                                          <option value="regular">Внутри газеты</option>
                                          <option value="front">Первая полоса</option>
                                        </select>
                                      </label>
                                    )}
                                  </div>
                                )}
                              </div>
                            ))}
                        </fieldset>
                        {selected?.id === 'land' && (
                          <fieldset className={styles.choiceSet}>
                            <legend>Количество заказчиков</legend>
                            <label className={styles.option}>
                              <input
                                type="radio"
                                checked={form.customers === 'one'}
                                onChange={() => set('customers', 'one')}
                              />
                              Один заказчик
                            </label>
                            <label className={styles.option}>
                              <input
                                type="radio"
                                checked={form.customers === 'many'}
                                onChange={() => set('customers', 'many')}
                              />
                              Несколько заказчиков
                            </label>
                          </fieldset>
                        )}
                        <>
                          <label className={styles.field}>
                            Дата и время вёрстки или публикации, если известны
                            <input
                              type="datetime-local"
                              value={form.deadline}
                              onChange={(e) => set('deadline', e.target.value)}
                            />
                          </label>
                          <p className={styles.hint}>
                            Если до указанного срока меньше 24 часов, прибавится 20%.
                          </p>
                          {form.placements.web && (
                            <>
                              <label className={styles.field}>
                                Закрепление на главной сайта, суток
                                <input
                                  type="number"
                                  min="0"
                                  max="30"
                                  value={form.pinDays}
                                  onChange={(e) =>
                                    set('pinDays', Math.max(0, Number(e.target.value)))
                                  }
                                />
                              </label>
                              <p className={styles.hint}>
                                Каждые сутки закрепления стоят 30% от базовой стоимости размещения
                                на сайте.
                              </p>
                            </>
                          )}
                        </>
                      </>
                    )}
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <h3>Добавьте текст</h3>
                  <p>{selected ? `` : 'Сначала выберите услугу.'}</p>
                  <div className={styles.fields}>
                    <label className={styles.field}>
                      Текст публикации
                      <textarea
                        value={form.text}
                        style={{ marginTop: 5 }}
                        maxLength={selected?.limit}
                        onChange={(e) => set('text', e.target.value)}
                        placeholder="Введите текст публикации"
                      />
                    </label>
                    <div className={styles.counter}>
                      {Array.from(form.text).length}
                      {selected ? ` / ${selected.limit}` : ''} символов
                    </div>
                    {selected?.areaRates && (
                      <div className={styles.two}>
                        <label className={styles.field}>
                          Ширина, мм
                          <input
                            type="number"
                            min="1"
                            value={form.width}
                            onChange={(e) => set('width', e.target.value)}
                            placeholder="Например, 50"
                          />
                        </label>
                        <label className={styles.field}>
                          Высота, мм
                          <input
                            type="number"
                            min="1"
                            value={form.height}
                            onChange={(e) => set('height', e.target.value)}
                            placeholder="Например, 30"
                          />
                        </label>
                      </div>
                    )}
                    {selected?.areaRates && (
                      <p className={styles.hint}>
                        Площадь рассчитывается как ширина × высота. Для точного расчёта укажите
                        размеры макета.
                      </p>
                    )}
                  </div>
                </>
              )}
              {step === 3 && (
                <>
                  <h3>Прикрепите материалы</h3>
                  <div className={styles.fields}>
                    <Box sx={{ bgcolor: '#fff', borderRadius: 2, p: 2, minWidth: 0 }}>
                      <Typography sx={{ fontSize: '16px', fontWeight: 800, marginBottom: '5px' }}>
                        Выберите файлы
                      </Typography>
                      <Typography
                        sx={{
                          color: '#555d59',
                          mt: 0.5,
                          mb: 1.25,
                          fontWeight: 600,
                          fontSize: '14px',
                        }}
                      >
                        Одна фотография JPG, PNG или WebP до 10 МБ. Желательно от 1200 px по длинной
                        стороне.
                      </Typography>
                      <Button
                        component="label"
                        variant="contained"
                        sx={{
                          backgroundColor: '#dcefe3',
                          color: '#096c37',
                          borderRadius: 2,
                          fontWeight: 800,
                          fontSize: '14px',
                          pr: '13px',
                          pl: '13px',
                        }}
                        size="small"
                      >
                        Выберите файл
                        <input
                          hidden
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,application/pdf"
                          multiple
                          onChange={(e) => onFiles(e.target.files)}
                        />
                      </Button>
                    </Box>
                    <ul className={styles.files}>
                      {files.map((file, i) => (
                        <li key={`${file.name}-${file.lastModified}`}>
                          {file.name}{' '}
                          <button
                            type="button"
                            className={styles.remove}
                            onClick={() => setFiles((old) => old.filter((_, index) => index !== i))}
                          >
                            Удалить
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
              {step === 4 && (
                <>
                  <h3>Укажите контакты</h3>
                  <div className={styles.fields}>
                    <label className={styles.field}>
                      Имя заявителя
                      <input
                        value={contact.name}
                        onChange={(e) => setContact({ ...contact, name: e.target.value })}
                      />
                    </label>
                    <label className={styles.field}>
                      Телефон
                      <input
                        type="tel"
                        value={contact.phone}
                        onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                        placeholder="+7 ___ ___-__-__"
                      />
                    </label>
                    <label className={styles.field}>
                      Email для чека
                      <input
                        type="email"
                        value={contact.email}
                        onChange={(e) => setContact({ ...contact, email: e.target.value })}
                      />
                    </label>
                    <label className={styles.check}>
                      <input
                        type="checkbox"
                        checked={contact.policy}
                        onChange={(e) => setContact({ ...contact, policy: e.target.checked })}
                      />
                      Я ознакомился с политикой конфиденциальности.
                    </label>
                    <label className={styles.check}>
                      <input
                        type="checkbox"
                        checked={contact.consent}
                        onChange={(e) => setContact({ ...contact, consent: e.target.checked })}
                      />
                      Согласен на обработку персональных данных.
                    </label>
                  </div>
                </>
              )}
              {step === 5 && !payment && (
                <>
                  <h3>{sent ? 'Заявка подготовлена' : 'Проверьте заявку'}</h3>
                  <dl className={styles.review}>
                    <dt>Услуга</dt>
                    <dd>{selected?.title}</dd>
                    <dt>Размещение</dt>
                    <dd>{quote.details.map((f) => f.label).join(', ')}</dd>
                    <dt>Текст</dt>
                    <dd>{form.text}</dd>
                    <dt>Вложения</dt>
                    <dd>{files.length ? files.map((f) => f.name).join(', ') : 'Нет'}</dd>
                    <dt>Заявитель</dt>
                    <dd>{contact.name}</dd>
                    <dt>Телефон</dt>
                    <dd>{contact.phone}</dd>
                    <dt>Email</dt>
                    <dd>{contact.email && `${contact.email}`}</dd>
                  </dl>
                  <p style={{ fontSize: '14px', fontWeight: 600 }}>
                    В рабочей версии сумма резервируется при оформлении заявки. Редакция проверяет
                    материал в течение 48 часов и подтверждает списание после одобрения.
                  </p>
                </>
              )}

              {step === 5 &&
                payment &&
                (() => {
                  const states: Record<PaymentStatus, { title: string; description: string }> = {
                    hold: {
                      title: 'Сумма зарезервирована',
                      description:
                        'Заявка на модерации. Редакция проверит материал в течение 48 часов.',
                    },
                    rework: {
                      title: 'Материал отправлен на доработку',
                      description: payment.note || 'Уточните текст или замените вложения.',
                    },
                    approved: {
                      title: 'Заявка одобрена',
                      description:
                        'В этом сценарии имитируются подтверждение списания, формирование чека и публикация.',
                    },
                    rejected: {
                      title: 'Заявка отклонена',
                      description: 'В этом сценарии сумма снимается с резерва.',
                    },
                  };
                  const current = states[payment.status];
                  return (
                    <>
                      <p className={styles.stepMeta}>Демонстрационная оплата</p>
                      <h3 style={{ marginBottom: '5px', fontWeight: 800 }}>{current.title}</h3>
                      <p role="status" style={{ fontWeight: 600 }}>
                        {current.description}
                      </p>
                      <p className={styles.demoNote}>
                        Заявка № {payment.id} · {rub(payment.total)}
                      </p>
                      {payment.status === 'hold' && (
                        <details className={styles.moderation}>
                          <summary style={{ marginBottom: 10 }}>Действия редакции · демо</summary>
                          <label className={styles.field}>
                            Комментарий к доработке
                            <textarea
                              value={moderatorNote}
                              maxLength={400}
                              onChange={(e) => setModeratorNote(e.target.value)}
                              placeholder="Что необходимо исправить?"
                            />
                          </label>
                          <div className={styles.moderationActions}>
                            <button
                              className={styles.btn}
                              type="button"
                              onClick={() =>
                                setPayment((old) => (old ? { ...old, status: 'approved' } : old))
                              }
                            >
                              Одобрить и опубликовать
                            </button>
                            <button
                              className={`${styles.btn} ${styles.secondary}`}
                              type="button"
                              onClick={() =>
                                setPayment((old) =>
                                  old
                                    ? { ...old, status: 'rework', note: moderatorNote.trim() }
                                    : old,
                                )
                              }
                            >
                              Отправить на доработку
                            </button>
                            <button
                              className={`${styles.btn} ${styles.secondary}`}
                              type="button"
                              onClick={() =>
                                setPayment((old) => (old ? { ...old, status: 'rejected' } : old))
                              }
                            >
                              Отклонить и снять резерв
                            </button>
                          </div>
                        </details>
                      )}
                      {payment.status === 'rework' && (
                        <button
                          className={styles.btn}
                          type="button"
                          onClick={() => {
                            setPayment((old) => (old ? { ...old, editing: true } : old));
                            setStep(2);
                          }}
                        >
                          Исправить заявку
                        </button>
                      )}
                      {(payment.status === 'approved' || payment.status === 'rejected') && (
                        <button
                          className={styles.btn}
                          type="button"
                          onClick={() => {
                            setForm(initial);
                            setFiles([]);
                            setContact({
                              name: '',
                              phone: '',
                              email: '',
                              policy: false,
                              consent: false,
                            });
                            setPayment(null);
                            setModeratorNote('');
                            setStep(0);
                          }}
                        >
                          Создать новую заявку
                        </button>
                      )}
                    </>
                  );
                })()}
              {(!payment || payment.editing) && (
                <div className={styles.actions}>
                  {step > (payment?.editing ? 2 : 0) && (
                    <button
                      className={`${styles.btn} ${styles.secondary}`}
                      type="button"
                      onClick={back}
                    >
                      Назад
                    </button>
                  )}
                  <button
                    className={styles.btn}
                    type="button"
                    onClick={
                      step === 5
                        ? () =>
                            setPayment({
                              id: `ДЕМО-${Date.now().toString(36).toUpperCase()}`,
                              total: quote.total,
                              status: 'hold',
                              note: '',
                              editing: false,
                            })
                        : () => next()
                    }
                    disabled={step === 5 ? false : !canNext()}
                  >
                    {payment?.editing && step === 3
                      ? 'Отправить исправления'
                      : step === 5
                        ? 'Перейти к оплате'
                        : 'Далее'}
                  </button>
                </div>
              )}
              {/* <div className={styles.actions}>
                {step > 0 && (
                  <button
                    className={`${styles.btn} ${styles.secondary}`}
                    type="button"
                    onClick={back}
                  >
                    Назад
                  </button>
                )}
                {
                  <button
                    className={styles.btn}
                    type="button"
                    onClick={step === 5 ? () => setSent(true) : () => next()}
                    disabled={step === 5 ? sent : !canNext()}
                  >
                    {step < 5 ? 'Далее' : 'Перейти к оплате'}
                  </button>
                }
              </div> */}
            </div>
            <aside className={styles.estimate}>
              <p className={styles.estimateTitle}>Стоимость размещения</p>
              <p className={styles.price}>{quote.total ? rub(quote.total) : '—'}</p>
              {quote.details.length > 0 && (
                <ul className={styles.breakdown}>
                  {quote.details.map((row, i) => (
                    <li key={i}>
                      <span>{row.label}</span>
                      <strong>{rub(row.price)}</strong>
                    </li>
                  ))}
                </ul>
              )}
              {quote.details.length === 0 && (
                <p style={{ fontSize: '16px', fontWeight: 500, color: '#0D0D0D' }}>
                  Укажите площадки и параметры публикации.
                </p>
              )}
              <p className={styles.demoNote}>
                Расчёт по тарифам редакции. Оплата в макете демонстрационная.
              </p>
            </aside>
          </div>
        </div>
      </section>

      <section className={`${styles.wrap} ${styles.news}`}>
        <h2>Есть новость для редакции?</h2>
        <p>
          Расскажите о событии, которое должно увидеть больше людей. Предложить новость можно
          бесплатно.
        </p>
        <button className={`${styles.btn} ${styles.newsButton}`} onClick={() => setOpen(true)}>
          Предложить новость
        </button>
      </section>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: '20px',
          justifyContent: 'space-between',
        }}
        component={'section'}
        className={styles.wrap}
      >
        <Box component={'div'} sx={{ flex: 1 }} className={styles.contacts}>
          <h2>Отдел рекламы</h2>
          <p>Поможем выбрать площадку и формат публикации.</p>
          <div className={styles.contactGrid}>
            <div style={{ display: 'flex', flexDirection: 'row', gap: 16 }}>
              <IconPhoneFill />
              <p>
                <strong>Позвонить</strong>
                <a href="tel:+79528058287">+7 952 805 82 87</a>
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'row', gap: 16 }}>
              <IconMessageFill />
              <p>
                <strong>Написать</strong>
                <a href="mailto:info.ssmedia@ya.ru">info.ssmedia@ya.ru</a>
              </p>
            </div>
          </div>
        </Box>
        <div className={styles.recipient}>
          <h3>Получатель платежей</h3>
          <h4>ООО «Томское предместье»</h4>
          <div style={{ display: 'flex', flexDirection: 'row', gap: 30 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <span>ИНН:</span>
              <span>ОГРН:</span>
              <span>Адрес:</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <b className={styles.recipientName}>7014043871</b>
              <b className={styles.recipientName}>1057001454454</b>

              <b className={styles.recipientName}>
                634535, Томская область, Томский район, с. Новорождественское, ул. Советская, 62
              </b>
            </div>
          </div>
        </div>
      </Box>

      <NewsDialog open={open} onClose={() => setOpen(false)} />
    </main>
  );
}
