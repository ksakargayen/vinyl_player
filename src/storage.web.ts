export const getItem = async (k: string) => {
  try { return localStorage.getItem(k); } catch { return null; }
};
export const setItem = async (k: string, v: string) => {
  try { localStorage.setItem(k, v); } catch {}
};
