// Batas sederhana per kunci (mis. IP) dalam jendela waktu, disimpan di memori proses.
export function createLimiter(max, windowMs) {
  const hits = new Map();
  return (key) => {
    const now = Date.now();
    if (hits.size > 5000) hits.clear();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    const blocked = recent.length >= max;
    if (!blocked) recent.push(now);
    hits.set(key, recent);
    return blocked;
  };
}
