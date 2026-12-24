/* ---------- 2d. NATAL (evento de fim de ano) ----------
   De 1º de dezembro a 6 de janeiro (Dia de Reis), pelo relógio da fada.
   Regras do evento, sem nada de tela: datas, presente do dia e acessórios.
   Cada dia aparece um presente embaixo da árvore. O progresso da temporada
   fica em state.natal = { season, days: ['2026-12-24', ...] }; os acessórios
   ganhos entram em state.unlocked e são dela para sempre.                */
const NATAL_ACCESSORIES = [
  { id: 'gorro', label: 'Gorro de Natal', slot: 'head', gifts: 1 },
  { id: 'cachecol', label: 'Cachecol listrado', slot: 'neck', gifts: 3 },
  { id: 'flocos', label: 'Flocos encantados', slot: 'aura', gifts: 6 },
];
const Natal = {
  tree: { x: 62 / 192 },
  gift: { x: 80 / 192 },
  // área de toque do presente (coordenadas do World); inclui a árvore
  hit(x, y) { return x > 0.24 && x < 0.46 && y > 0.5; },
  treats: [
    { text: 'uma caneca de chocolate quente', k: 'energy', v: 10 },
    { text: 'biscoitos de gengibre', k: 'hunger', v: 15 },
    { text: 'um globo de neve', k: 'fun', v: 15 },
    { text: 'um sininho dourado', k: 'affection', v: 15 },
  ],
  on(s) { const d = new Date(s.simTime), m = d.getMonth(); return m === 11 || (m === 0 && d.getDate() <= 6); },
  // ano do dezembro da temporada (janeiro ainda conta para o Natal anterior)
  season(s) { const d = new Date(s.simTime); return d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear(); },
  dayKey(s) { const d = new Date(s.simTime); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
  isChristmas(s) { const d = new Date(s.simTime); return d.getMonth() === 11 && d.getDate() === 25; },
  days(s) { return s.natal && s.natal.season === this.season(s) ? s.natal.days : []; },
  hasGift(s) { return this.on(s) && !s.gone && s.stage !== 'bud' && !this.days(s).includes(this.dayKey(s)); },
  // próximo acessório do evento que ela ainda não tem
  next(s) { return NATAL_ACCESSORIES.find(a => !s.unlocked.includes(a.id)); },
  // abre a temporada; devolve true só na primeira vez
  begin(s) {
    if (!this.on(s) || (s.natal && s.natal.season === this.season(s))) return false;
    s.natal = { season: this.season(s), days: [] };
    return true;
  },
  // abre o presente do dia: { acc } ou { treat }; null se não há presente
  open(s) {
    if (!this.hasGift(s)) return null;
    this.begin(s);
    s.natal.days = [...s.natal.days, this.dayKey(s)];
    const n = s.natal.days.length;
    s.fun = cl(s.fun + 15); s.affection = cl(s.affection + 15);
    if (this.isChristmas(s)) s.fun = s.affection = 100;
    const acc = NATAL_ACCESSORIES.find(a => n >= a.gifts && !s.unlocked.includes(a.id));
    if (acc) {
      s.unlocked = [...s.unlocked, acc.id]; s.wear = Object.assign({}, s.wear, { [acc.slot]: acc.id });
      return { acc };
    }
    const treat = this.treats[n % this.treats.length];
    s[treat.k] = cl(s[treat.k] + treat.v);
    return { treat };
  },
  countdown(s) {
    if (this.isChristmas(s)) return 'Feliz Natal!';
    const d = new Date(s.simTime), today = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()), y = this.season(s);
    const left = end => Math.round((end - today) / 86400000), n = left(Date.UTC(y, 11, 25));
    if (n > 0) return n === 1 ? 'Amanhã é Natal!' : `Faltam ${n} dias para o Natal`;
    const r = left(Date.UTC(y + 1, 0, 6));
    return r === 0 ? 'Último dia do evento' : `Vai até 6 de janeiro`;
  },
};
