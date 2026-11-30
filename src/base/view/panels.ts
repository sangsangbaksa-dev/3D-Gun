// DOM 창: 상점 창, 건설 HUD. 스타일은 이 파일이 직접 주입한다 (index.html 은 W7 소유).
import { BUILDINGS, BUILDING_ORDER, RES_BUY_PRICE, RES_KEYS, exchangeSellUnit, type BuildingId } from '../../data';
import { state } from '../../core/state';
import { costText, canAfford, type Building, type Cost } from '../logic/base';
import { buy, sell, sellAll, sellValue } from '../logic/shop';
import { bldDesc, bldName, onLocaleChange, placeReason, resLabel, t } from '../../i18n';
import { novemberMoodKey } from '../../ui/seasonal';

const CSS = `
.bz-root{position:fixed;inset:0;pointer-events:none;font-family:'Malgun Gothic','Apple SD Gothic Neo',system-ui,sans-serif;color:#eef3f6;z-index:4}
.bz-banner{position:absolute;top:56px;left:50%;transform:translateX(-50%);padding:6px 16px;border-radius:999px;background:linear-gradient(90deg,#0e2a36e6,#12384ae6);border:1px solid #7fe3ff66;font-size:13px;letter-spacing:.2px;text-shadow:0 1px 2px #000;white-space:nowrap;display:none}
.bz-banner b{color:#7fe3ff}
.bz-pal{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);display:none;gap:8px;padding:10px;border-radius:14px;background:#0b141bd9;border:1px solid #ffffff22;backdrop-filter:blur(6px);box-shadow:0 8px 30px #000a}
.bz-slot{position:relative;width:96px;padding:8px 6px 7px;border-radius:10px;background:#16222c;border:1px solid #ffffff1a;text-align:center;transition:transform .2s ease-out,border-color .2s ease-out,box-shadow .2s ease-out,opacity .2s ease-out}
.bz-slot.sel{border-color:#7fe3ff;background:#1b3340;transform:translateY(-6px);box-shadow:0 6px 18px #7fe3ff33}
.bz-slot.off{opacity:.55}
.bz-key{position:absolute;top:4px;left:6px;font-size:10px;color:#9fb3c0;font-weight:700}
.bz-ico{font-size:26px;line-height:32px}
.bz-nm{font-size:12px;font-weight:700;margin:2px 0 3px}
.bz-cost{font-size:10.5px;line-height:1.35;color:#c5d3dc}
.bz-cost i{font-style:normal;color:#ff7b72}
.bz-info{position:absolute;left:50%;bottom:166px;transform:translateX(-50%);min-width:320px;max-width:520px;padding:8px 14px;border-radius:10px;background:#0b141bd9;border:1px solid #ffffff22;font-size:12.5px;line-height:1.5;text-align:center;display:none}
.bz-info em{font-style:normal;color:#ffb347}
.bz-tip{position:absolute;left:50%;top:56%;transform:translateX(-50%);padding:3px 10px;border-radius:6px;background:#000a;font-size:13px;display:none;white-space:nowrap}
.bz-tip.bad{color:#ff8a80}.bz-tip.good{color:#9be9a8}
.bz-hover{position:absolute;left:50%;top:38%;transform:translateX(-50%);padding:8px 14px;border-radius:10px;background:#0b141be6;border:1px solid #ffb34766;font-size:12.5px;line-height:1.55;text-align:center;display:none}
.bz-hover b{font-size:14px}
.bz-hover kbd{background:#ffffff1c;border-radius:4px;padding:0 5px;font-family:inherit;font-size:11px}
.bz-ov{position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:#000b;pointer-events:auto;z-index:6}
.bz-card{width:min(760px,96vw);max-height:88vh;overflow:auto;background:linear-gradient(160deg,#1b2530,#141b23);border:1px solid #ffffff26;border-radius:16px;padding:20px 24px 18px;box-shadow:0 20px 60px #000c}
.bz-card h2{margin:0 0 2px;font-size:22px}
.bz-sub{color:#9fb3c0;font-size:12.5px;margin-bottom:12px}
.bz-gold{float:right;font-size:18px;font-weight:700;color:#f2c14e}
.bz-cols{display:grid;grid-template-columns:1.35fr 1fr;gap:18px}
@media(max-width:620px){.bz-cols{grid-template-columns:1fr}}
.bz-h{font-size:12px;color:#7fe3ff;font-weight:700;letter-spacing:.5px;margin:2px 0 6px}
.bz-row{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #ffffff12;font-size:13.5px}
.bz-row .n{flex:1}.bz-row small{color:#9fb3c0}
.bz-xrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #ffffff12;font-size:13.5px}
.bz-xrow .n{flex:1 1 200px}.bz-xrow small{color:#9fb3c0}
.bz-xrow .btns{display:flex;flex-wrap:wrap;gap:4px}
.bz-btn{background:#2f6f4e;color:#fff;border:0;border-radius:7px;padding:5px 10px;font:inherit;font-size:12.5px;cursor:pointer}
.bz-btn:hover:not(:disabled){filter:brightness(1.2)}
.bz-btn:disabled{background:#37404a;color:#8a96a0;cursor:default}
.bz-btn.gold{background:#8a6a1b}.bz-btn.sec{background:#44505f}
.bz-keybox{padding:10px;border-radius:10px;background:#101820;border:1px solid #ffffff14;margin-bottom:10px}
.bz-keybox .t{font-weight:700}.bz-keybox .d{font-size:12px;color:#9fb3c0;margin:2px 0 8px}
.bz-foot{display:flex;justify-content:space-between;align-items:center;margin-top:14px}
.bz-mood{display:block;margin-top:4px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;opacity:.85;color:#7aa8c8}
.bz-ex-mood{display:block;margin-top:6px;font-size:11px;letter-spacing:.14em;color:#8ec4e8bb;font-weight:600}
body[data-late-november="1"] .bz-btn:not(:disabled){box-shadow:0 0 10px #3a5a7828}
body[data-late-november="1"] .bz-ex-mood{letter-spacing:.18em;text-transform:uppercase;opacity:.9}
body[data-season="november"] .bz-banner{background:linear-gradient(90deg,#0e2a36e6,#12384ae6);border-color:#6a9cc466}
body[data-season="november"] .bz-banner b,body[data-season="november"] .bz-h{color:#8ec4e8}
body[data-season="november"] .bz-pal{border-color:#6a9cc444;box-shadow:0 8px 30px #000a,0 0 22px #3a5a7828}
body[data-season="november"] .bz-slot.sel{border-color:#6a9cc4;box-shadow:0 6px 18px #4a709033}
body[data-season="november"] .bz-card{border-color:#6a9cc466;box-shadow:0 20px 60px #000c,0 0 32px #3a5a7844}
body[data-season="november"] .bz-hover{border-color:#6a9cc466}
body[data-season="november"] .bz-info{border-color:#6a9cc433}
body[data-season="december"] .bz-banner{border-color:#8a7ac866}
body[data-season="december"] .bz-banner b,body[data-season="december"] .bz-h{color:#b8a8e0}
body[data-season="december"] .bz-pal{border-color:#8a7ac444;box-shadow:0 8px 30px #000a,0 0 22px #4a3a6828}
body[data-season="december"] .bz-slot.sel{border-color:#8a7ac8;box-shadow:0 6px 18px #4a3a6833}
body[data-season="december"] .bz-card{border-color:#8a7ac866;box-shadow:0 20px 60px #000c,0 0 32px #4a3a6844}
body[data-late-november="1"] .bz-banner{border-color:#7ab0d477;box-shadow:0 0 24px #3a5a7828}
body[data-late-november="1"] .bz-mood{color:#8ec4e8bb}
body[data-late-november="1"] .bz-pal{box-shadow:0 8px 34px #000a,0 0 28px #4a709038}
body[data-late-november="1"] .bz-card{border-color:#7ab0d477;box-shadow:0 20px 60px #000c,0 0 40px #4a709055}
body[data-late-november="1"] .bz-slot{transition-duration:.14s}
body[data-late-november="1"] .bz-ov{background:radial-gradient(ellipse at 50% 40%,#0a1828cc,#000d)}
`;

const ICON: Record<BuildingId, string> = { tower: '🗼', mgtower: '🔫', barricade: '🚧', trap: '🕸️', lab: '🧪', barracks: '🏠', shop: '🏪' };

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent?: HTMLElement, html = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; parent?.appendChild(e); return e;
};

export class BasePanels {
  private root: HTMLDivElement;
  private banner: HTMLDivElement; private pal: HTMLDivElement; private info: HTMLDivElement; private tip: HTMLDivElement; private hover: HTMLDivElement;
  private slots: HTMLDivElement[] = [];
  private ov: HTMLDivElement; private card: HTMLDivElement;
  private last = new Map<HTMLElement, string>();
  shopOpen = false;
  onShopClose: () => void = () => {};
  private buildHudCache: { active: boolean; sel: number; phase: string; tip: { text: string; ok: boolean } | null; hover: Building | null; hoverLines: string; nearGateMsg: string | null } | null = null;

  constructor() {
    const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
    this.root = el('div', 'bz-root', document.body);
    this.banner = el('div', 'bz-banner', this.root);
    this.pal = el('div', 'bz-pal', this.root);
    this.info = el('div', 'bz-info', this.root);
    this.tip = el('div', 'bz-tip', this.root);
    this.hover = el('div', 'bz-hover', this.root);
    BUILDING_ORDER.forEach((id, i) => {
      const s = el('div', 'bz-slot', this.pal, `<div class="bz-key">${i + 1}</div><div class="bz-ico">${ICON[id]}</div><div class="bz-nm"></div><div class="bz-cost"></div>`);
      this.slots.push(s);
    });
    this.ov = el('div', 'bz-ov', document.body);
    this.card = el('div', 'bz-card', this.ov);
    addEventListener('keydown', (e) => { if (this.shopOpen && (e.code === 'Escape' || e.code === 'KeyE')) this.closeShop(); });
    this.ov.addEventListener('mousedown', (e) => { if (e.target === this.ov) this.closeShop(); });
    onLocaleChange(() => {
      if (this.shopOpen) this.renderShop();
      if (this.buildHudCache?.active) {
        const c = this.buildHudCache;
        this.buildHud(c.active, c.sel, c.phase, c.tip, c.hover, c.hoverLines, c.nearGateMsg);
      }
    });
  }

  private set(e: HTMLElement, html: string) { if (this.last.get(e) !== html) { this.last.set(e, html); e.innerHTML = html; } }
  private show(e: HTMLElement, on: boolean, disp = 'block') { e.style.display = on ? disp : 'none'; }

  // ---- 건설 HUD ----
  buildHud(active: boolean, sel: number, phase: string, tip: { text: string; ok: boolean } | null, hover: Building | null, hoverLines: string, nearGateMsg: string | null) {
    this.buildHudCache = { active, sel, phase, tip, hover, hoverLines, nearGateMsg };
    this.show(this.banner, active, 'block');
    this.show(this.pal, active, 'flex');
    this.show(this.info, active, 'block');
    this.show(this.tip, active && !!tip && !hover, 'block');
    this.show(this.hover, active && !!hover, 'block');
    if (!active) return;
    const prep = phase === 'prep';
    const buildMood = prep ? novemberMoodKey('build.banner.moodLateNov', 'build.banner.moodCurtain', 'build.banner.moodVestige', 'build.banner.moodThreshold', 'build.banner.moodLiminal', 'build.banner.moodCusp', 'build.banner.moodEclipse', 'build.banner.moodTerminus') : null;
    const mood = buildMood ? `<span class="bz-mood">${t(buildMood)}</span>` : '';
    this.set(this.banner, (prep ? t('build.banner.prep') : t('build.noCombat')) + mood);
    BUILDING_ORDER.forEach((id, i) => {
      const d = BUILDINGS[id];
      const ok = canAfford(d.cost);
      const parts = RES_KEYS.filter((k) => (d.cost[k] ?? 0) > 0).map((k) => {
        const lack = state.res[k] < (d.cost[k] as number);
        const label = resLabel(k);
        return lack ? `<i>${label} ${d.cost[k]}</i>` : `${label} ${d.cost[k]}`;
      });
      this.slots[i].className = 'bz-slot' + (i === sel ? ' sel' : '') + (ok ? '' : ' off');
      this.set(this.slots[i].querySelector('.bz-nm') as HTMLElement, bldName(id, d.name));
      this.set(this.slots[i].querySelector('.bz-cost') as HTMLElement, parts.join('<br>'));
    });
    const kind = BUILDING_ORDER[sel];
    const d = BUILDINGS[kind];
    let stat = '';
    if (d.turret) {
      const l = d.turret.levels[0];
      stat = t('build.info.turret', { dmg: l.dmg, rate: (1 / l.rate).toFixed(1), range: l.range, ammo: d.turret.ammo });
    }
    if (d.trap) stat = t('build.info.trap', { radius: d.trap.radius, slow: Math.round((1 - d.trap.slow) * 100), dps: d.trap.dps });
    const hpLine = t('build.info.hp', { hp: d.hp });
    this.set(this.info, `<b>${bldName(kind, d.name)}</b> — ${bldDesc(kind, d.desc)}<br><span style="color:#9fb3c0">${hpLine}${stat}</span>` + (nearGateMsg ? `<br><em>${nearGateMsg}</em>` : ''));
    if (tip) { this.set(this.tip, tip.text); this.tip.className = 'bz-tip ' + (tip.ok ? 'good' : 'bad'); }
    if (hover) this.set(this.hover, hoverLines);
  }

  // ---- 상점 ----
  openShop() {
    this.shopOpen = true;
    this.ov.style.display = 'flex';
    document.exitPointerLock?.();
    this.renderShop();
  }
  closeShop() {
    if (!this.shopOpen) return;
    this.shopOpen = false;
    this.ov.style.display = 'none';
    this.onShopClose();
  }
  /** state:changed 에서 호출 */
  refreshShop() { if (this.shopOpen) this.renderShop(); }

  private renderShop() {
    const c = this.card;
    c.innerHTML = '';
    el('div', 'bz-gold', c, `🪙 ${state.gold}`);
    el('h2', '', c, t('hub.exchange.title'));
    const exMood = novemberMoodKey('hub.exchange.moodLateNov', 'hub.exchange.moodCurtain', 'hub.exchange.moodVestige', 'hub.exchange.moodThreshold', 'hub.exchange.moodLiminal', 'hub.exchange.moodCusp', 'hub.exchange.moodEclipse', 'hub.exchange.moodTerminus');
    const exSub = t('hub.exchange.sub') + (exMood ? `<span class="bz-ex-mood">${t(exMood)}</span>` : '') + ' (E / Esc)';
    el('div', 'bz-sub', c, exSub);
    const sellBonus = state.start.exchangeSellBonus ?? 0;
    for (const k of RES_KEYS) {
      const sellP = exchangeSellUnit(k, sellBonus), buyP = RES_BUY_PRICE[k];
      const row = el('div', 'bz-xrow', c);
      const label = resLabel(k);
      el('div', 'n', row, `${label} <small>${t('hub.exchange.sellPx', { n: sellP })} · ${t('hub.exchange.buyPx', { n: buyP })} · ${state.res[k]}</small>`);
      const btns = el('div', 'btns', row);
      const s1 = el('button', 'bz-btn', btns, t('hub.exchange.sell1'));
      const sa = el('button', 'bz-btn', btns, t('hub.exchange.sellAll'));
      const b1 = el('button', 'bz-btn gold', btns, t('hub.exchange.buy1'));
      const b10 = el('button', 'bz-btn gold', btns, t('hub.exchange.buy10'));
      s1.disabled = state.res[k] < 1;
      sa.disabled = state.res[k] < 1;
      b1.disabled = state.gold < buyP;
      b10.disabled = state.gold < buyP * 10;
      s1.onclick = () => sell(k, 1);
      sa.onclick = () => sell(k, state.res[k]);
      b1.onclick = () => buy(k, 1);
      b10.onclick = () => buy(k, 10);
    }
    const foot = el('div', 'bz-foot', c);
    const all = el('button', 'bz-btn', foot, `${t('hub.exchange.sellAll')} +${sellValue()}G`); all.disabled = sellValue() <= 0; all.onclick = () => sellAll();
    const close = el('button', 'bz-btn sec', foot, t('settings.close')); close.onclick = () => this.closeShop();
  }
}

export const hoverText = (b: Building, repair: Cost | null, up: { cost: Cost; gold: number } | null, refund: string): string => {
  const d = BUILDINGS[b.kind];
  const lines = [`<b>${bldName(b.kind, d.name)}</b>${d.turret ? ` Lv${b.level}` : ''} · ${t('build.hover.hp', { cur: Math.ceil(b.hp), max: b.maxHp })}`];
  if (d.turret) lines.push(t('build.hover.ammo', { ammo: b.ammo, max: d.turret.ammo }));
  const keys: string[] = [];
  if (repair) keys.push(t('build.hover.repair', { cost: costText(repair) }));
  if (up) keys.push(t('build.hover.upgrade', { cost: costText(up.cost, up.gold) }));
  keys.push(t('build.hover.demolish', { refund }));
  lines.push(keys.join('<br>'));
  return lines.join('<br>');
};
