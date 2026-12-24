/**
 * Garis Hidup — Helper UI Emigrasi, Filter Kawasan 17 Negara & Visa LN
 * Menjaga ui/modals.js tetap ramping dan nyaman di layar mobile 390px.
 */
import { REGION_FILTER_TABS, getCountryRule } from '../data/visa-rules-data.js?v=v13';

export function getRegionTabForSchool(school) {
  if (!school?.isAbroad) return 'semua';
  const rule = getCountryRule(school.country);
  return rule?.regionTab || 'semua';
}

export function renderRegionFilterChipsHtml(activeTab = 'semua', dataAttr = 'data-regtab') {
  return `
    <div class="chip-row" style="margin-bottom:8px;overflow-x:auto;flex-wrap:nowrap;-webkit-overflow-scrolling:touch;padding-bottom:2px;">
      ${REGION_FILTER_TABS.map((t) => `
        <button class="chip-btn ${t.id === activeTab ? 'active' : ''}" ${dataAttr}="${t.id}" style="white-space:nowrap;flex-shrink:0;">
          ${t.label}
        </button>
      `).join('')}
    </div>
  `;
}

export function filterEmigrationOptionsByRegion(opts, activeTab = 'semua') {
  if (!activeTab || activeTab === 'semua') return opts;
  return opts.filter((o) => {
    if (o.section === 'abroad_now' || o.section === 'domestic') return true;
    if (o.regionTab) return o.regionTab === activeTab;
    return true;
  });
}

export function renderEmigrationOptionSubtitle(o) {
  if (o.section === 'country') {
    const bits = [];
    if (o.taxRate === 0) bits.push('Pajak 0%');
    if (o.prAllowed === false) bits.push('Tanpa PR');
    if (o.visaSummary) bits.push(o.visaSummary);
    return bits.join(' · ');
  }
  if (o.id === 'prog_ausbildung_de') {
    return 'Min. SMA/SMK, Jerman/Arab ≥35, SKCK bersih. Digaji stipend 3 th → Job-Seeker 2 th.';
  }
  if (o.id === 'prog_whv_au') {
    return 'Usia 18–30, Inggris ≥35, SKCK bersih. Kerja layanan dapat perpanjang +1 th.';
  }
  return '';
}
