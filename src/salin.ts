/** Salin teks. Kalau izin clipboard ditolak, coba cara lama. */
export async function salin(teks: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(teks);
    return true;
  } catch {
    const el = document.createElement('textarea');
    el.value = teks;
    el.style.cssText = 'position:fixed;opacity:0';
    // Di dalam dialog modal, elemen di luar dialog tidak bisa difokus.
    (document.querySelector('dialog[open]') ?? document.body).append(el);
    el.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    el.remove();
    return ok;
  }
}
