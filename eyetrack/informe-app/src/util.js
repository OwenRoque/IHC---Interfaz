export const mmss = (ms) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export const durationText = (ms) => {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`;
};

/** Último elemento con t <= time en una lista ordenada por t. */
export function atTime(list, time, key = (x) => x.t) {
  let lo = 0, hi = list.length - 1, found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (key(list[mid]) <= time) { found = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return found;
}

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
