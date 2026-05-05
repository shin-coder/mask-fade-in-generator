export const preview = () => {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('on');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.3,
    },
  );

  document.querySelectorAll<HTMLElement>('[data-fade]').forEach((element) => {
    observer.observe(element);
  });
};
