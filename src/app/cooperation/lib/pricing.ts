import { bannerDesigns, bannerSlots, channels, services } from './data';

export type FormState = {
  service: string;
  kind: 'publication' | 'banner';
  customers: 'one' | 'many';
  placements: Record<string, { count: number; position: 'front' | 'regular' }>;
  slot: number;
  weeks: number;
  design: string;
  adMaterial: 'ready' | 'dimensions';
  width: string;
  height: string;
  area: string;
  deadline: string;
  pinDays: number;
  text: string;
};

export function calculatePrice(state: FormState) {
  const item = services.find((service) => service.id === state.service);
  if (!item) return { details: [] as { label: string; price: number }[], total: 0 };
  const details: { label: string; price: number }[] = [];
  if (item.id === 'advertising' && state.kind === 'banner') {
    const slot = bannerSlots[state.slot];
    const design = bannerDesigns.find((x) => x.id === state.design);
    if (!slot) return { details, total: 0 };
    details.push({
      label: `${slot[0]} · ${slot[1]} × ${slot[2]} px · ${state.weeks} нед.`,
      price: slot[3] * state.weeks,
    });
    if (design?.rate) details.push({ label: design.name, price: design.rate });
  } else {
    const allowed = channels.filter((channel) => !item.printOnly || channel.id !== 'web');
    const selected = allowed.filter((channel) => state.placements[channel.id]);
    const area =
      state.adMaterial === 'ready'
        ? Number(state.width) * Number(state.height)
        : Number(state.area);
    const squares = Math.round(Array.from(state.text).length / 15.75);
    for (const channel of selected) {
      const placement = state.placements[channel.id];
      let unit = item.rate ?? 0;
      let suffix = '';
      if (item.id === 'land') {
        unit = squares * (state.customers === 'many' ? 70 : 40);
        suffix = ` · квадратура: ${squares}`;
      }
      if (item.areaRates) {
        unit =
          area *
          (channel.id !== 'web' && placement.position === 'front'
            ? item.areaRates.front
            : item.areaRates.regular);
        suffix =
          channel.id === 'web'
            ? ''
            : placement.position === 'front'
              ? ' · первая полоса'
              : ' · внутри газеты';
      }
      details.push({
        label: `${channel.name}${suffix} · выходов: ${placement.count}`,
        price: unit * placement.count,
      });
    }
    const base = details.reduce((sum, row) => sum + row.price, 0);
    if (
      state.deadline &&
      new Date(state.deadline).getTime() > Date.now() &&
      new Date(state.deadline).getTime() - Date.now() < 86400000
    ) {
      details.push({ label: 'Срочность +20%', price: Math.round(base * 20) / 100 });
    }
    const webBase = details.find((row) => row.label.startsWith('Сайт'))?.price ?? 0;
    if (webBase && state.pinDays > 0)
      details.push({
        label: `Закрепление на сайте · суток: ${state.pinDays}`,
        price: webBase * 0.3 * state.pinDays,
      });
  }
  return {
    details,
    total: Math.round(details.reduce((sum, row) => sum + row.price, 0) * 100) / 100,
  };
}

export const rub = (value: number) =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 2,
  }).format(value);
