// Màu theo Social Guideline v1 (04/12/2026)
export type PageTheme = { bg: string; ink: string; accent: string; soft: string; mut: string; handle: string };
export const PAGES: Record<string, PageTheme> = {
  finance: { bg: '#F4F1EA', ink: '#0F1B2D', accent: '#1F7A52', soft: '#D9E7DF', mut: '#5B6472', handle: '@handle' } // TODO: đổi handle khi tạo xong page,
  growth: { bg: '#F5F4F0', ink: '#18181B', accent: '#D9480F', soft: '#F6DED3', mut: '#5F5F66', handle: '@handle' },
  amazon: { bg: '#F3F6F6', ink: '#0B3B3C', accent: '#C77700', soft: '#F6E6C8', mut: '#52666A', handle: '@amazon2shopify.imp' },
};
export const HEAD = '"Space Grotesk", sans-serif';
export const BODY = 'Inter, sans-serif';
