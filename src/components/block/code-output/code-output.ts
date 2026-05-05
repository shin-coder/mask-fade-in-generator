export const output = () => {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const key = btn.dataset.copy;
      const target = document.querySelector<HTMLElement>(`[data-code="${key}"]`);
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent ?? '');
        const original = btn.textContent;
        btn.textContent = 'コピー済み';
        btn.dataset.copied = 'true';
        setTimeout(() => {
          btn.textContent = original;
          delete btn.dataset.copied;
        }, 1500);
      } catch (e) {
        console.error('clipboard write failed', e);
      }
    });
  });
};
