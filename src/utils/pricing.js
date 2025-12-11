function calcLinePrice(basePrice, selected, modifiers) {
  let total = basePrice;
  const byId = Object.fromEntries((modifiers || []).map(m => [m.id, m]));
  for (const [modId, val] of Object.entries(selected || {})) {
    const mod = byId[modId];
    if (!mod) continue;
    if (mod.type === 'single') {
      const opt = mod.options.find(o => o.id === val);
      if (opt) total += opt.priceDelta || 0;
    } else if (mod.type === 'multi') {
      const arr = Array.isArray(val) ? val : [];
      for (const v of arr) {
        const opt = mod.options.find(o => o.id === v);
        if (opt) total += opt.priceDelta || 0;
      }
    }
  }
  return Number(total.toFixed(2));
}

function validateSelection(selected, modifiers) {
  const errors = [];
  const byId = Object.fromEntries((modifiers || []).map(m => [m.id, m]));

  for (const mod of modifiers || []) {
    const val = selected?.[mod.id];
    if (mod.required) {
      if (mod.type === 'single' && !val) errors.push(`Missing required: ${mod.name}`);
      if (mod.type === 'multi' && (!Array.isArray(val) || val.length === 0))
        errors.push(`Select at least one option for: ${mod.name}`);
    }
    if (val) {
      if (mod.type === 'single') {
        const ok = mod.options.some(o => o.id === val);
        if (!ok) errors.push(`Invalid option for ${mod.name}`);
      } else {
        const arr = Array.isArray(val) ? val : [];
        if (mod.maxSelect && arr.length > mod.maxSelect)
          errors.push(`Too many for ${mod.name} (max ${mod.maxSelect})`);
        for (const v of arr) {
          const ok = mod.options.some(o => o.id === v);
          if (!ok) errors.push(`Invalid option "${v}" for ${mod.name}`);
        }
      }
    }
  }
  for (const k of Object.keys(selected || {})) {
    if (!byId[k]) errors.push(`Unknown modifier: ${k}`);
  }
  return errors;
}

module.exports = { calcLinePrice, validateSelection };
