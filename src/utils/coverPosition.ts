export interface CoverDisplayStyle {
  objectPosition: string;
  objectFit: 'cover' | 'contain';
}

/**
 * Reads the user's saved cover banner crop/fit preferences from localStorage
 * so all hub profile cards (/network, /profile, /colleges, /resume, /learning)
 * render the cover image uniformly.
 */
export function getSavedCoverDisplay(): CoverDisplayStyle {
  let x = 50;
  let y = 50;
  let fit: 'cover' | 'contain' = 'cover';
  try {
    const sx = Number(localStorage.getItem('txc_cover_pos_x'));
    if (!Number.isNaN(sx) && sx >= 0 && sx <= 100) x = sx;
    const sy = Number(localStorage.getItem('txc_cover_pos_y'));
    if (!Number.isNaN(sy) && sy >= 0 && sy <= 100) y = sy;
    if (localStorage.getItem('txc_cover_fit') === 'contain') fit = 'contain';
  } catch {
    // ignore storage errors
  }
  return {
    objectPosition: `${x}% ${y}%`,
    objectFit: fit,
  };
}
