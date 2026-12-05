/** A local, generated portrait placeholder (no network needed in tests). */
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7aa2d6"/><stop offset="1" stop-color="#2d4f80"/></linearGradient></defs>
<rect width="64" height="64" fill="url(#g)"/><circle cx="32" cy="25" r="11" fill="#f2e3d5"/><path d="M12 60c2-12 10-18 20-18s18 6 20 18z" fill="#f2e3d5"/></svg>`;

export const samplePortrait = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
