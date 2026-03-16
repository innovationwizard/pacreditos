import DATA from '../data/projectData.js';

// Get all units flat
export function getAllUnits() {
  const units = [];
  for (const p of DATA.projects) {
    for (const t of p.towers) {
      for (const u of t.units) {
        units.push({ ...u, projectName: p.name, towerName: t.name });
      }
    }
  }
  return units;
}

// Get project by name
export function getProject(name) {
  return DATA.projects.find(p => p.name === name);
}

// Compute stats for a set of units
export function computeStats(units) {
  const total = units.length;
  const vendido = units.filter(u => u.status === 'VENDIDO');
  const reservado = units.filter(u => u.status === 'RESERVADO');
  const disponible = units.filter(u => u.status === 'DISPONIBLE');

  const valorVendido = vendido.reduce((s, u) => s + (u.precioTotal || 0), 0);
  const valorReservado = reservado.reduce((s, u) => s + (u.precioTotal || 0), 0);
  const valorDisponible = disponible.reduce((s, u) => s + (u.precioTotal || 0), 0);
  const valorTotal = valorVendido + valorReservado + valorDisponible;

  // Absorption = (vendido + reservado) / total
  const absorption = total > 0 ? (vendido.length + reservado.length) / total : 0;

  return {
    total,
    vendido: vendido.length,
    reservado: reservado.length,
    disponible: disponible.length,
    valorVendido,
    valorReservado,
    valorDisponible,
    valorTotal,
    absorption,
  };
}

// Group units by a field
export function groupBy(units, field) {
  const map = {};
  for (const u of units) {
    const key = u[field] || 'N/A';
    if (!map[key]) map[key] = [];
    map[key].push(u);
  }
  return map;
}

// Get vendor stats
export function getVendorStats(units) {
  const byVendor = {};
  for (const u of units) {
    const v = u.vendor || '';
    if (!v || v.toLowerCase() === 'disponible' || v === 'X' || v === '0') continue;
    if (!byVendor[v]) byVendor[v] = { name: v, total: 0, vendido: 0, reservado: 0, disponible: 0, valorVendido: 0, valorTotal: 0, projects: new Set() };
    byVendor[v].total++;
    byVendor[v][u.status.toLowerCase()]++;
    if (u.status === 'VENDIDO') byVendor[v].valorVendido += (u.precioTotal || 0);
    byVendor[v].valorTotal += (u.precioTotal || 0);
    byVendor[v].projects.add(u.projectName);
  }
  return Object.values(byVendor)
    .map(v => ({ ...v, projects: [...v.projects] }))
    .sort((a, b) => b.total - a.total);
}

// Get status by level for a set of units
export function getStatusByLevel(units) {
  const levels = [...new Set(units.map(u => u.level))].sort((a, b) => a - b);
  return levels.map(lv => {
    const lvUnits = units.filter(u => u.level === lv);
    return {
      level: `N${lv}`,
      levelNum: lv,
      Vendido: lvUnits.filter(u => u.status === 'VENDIDO').length,
      Reservado: lvUnits.filter(u => u.status === 'RESERVADO').length,
      Disponible: lvUnits.filter(u => u.status === 'DISPONIBLE').length,
      total: lvUnits.length,
    };
  });
}

// Get model distribution
export function getModelStats(units) {
  const byModel = {};
  for (const u of units) {
    const m = u.model || 'N/A';
    if (!byModel[m]) byModel[m] = { model: m, total: 0, vendido: 0, reservado: 0, disponible: 0, area: 0 };
    byModel[m].total++;
    byModel[m][u.status.toLowerCase()]++;
    if (u.area) byModel[m].area = u.area; // they share the same area per model
  }
  return Object.values(byModel).sort((a, b) => b.total - a.total);
}

// Get financing mix
export function getFinancingMix(units) {
  const mix = { fha: 0, contado: 0, credito: 0, sinInfo: 0 };
  const soldOrReserved = units.filter(u => u.status !== 'DISPONIBLE');
  for (const u of soldOrReserved) {
    if (u.fha) mix.fha++;
    else if (u.contado) mix.contado++;
    else if (u.financiamiento > 0) mix.credito++;
    else mix.sinInfo++;
  }
  return mix;
}

// Get income source distribution
export function getIncomeSourceMix(units) {
  const mix = {};
  const active = units.filter(u => u.status !== 'DISPONIBLE');
  for (const u of active) {
    const src = u.incomeSource || 'Sin información';
    mix[src] = (mix[src] || 0) + 1;
  }
  return Object.entries(mix)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export { DATA };
