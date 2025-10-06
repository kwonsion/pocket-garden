// Confetti utility functions for celebrations
export const triggerConfetti = (element?: HTMLElement) => {
  const host = element ?? document.body;
  const confetti = document.createElement('div');
  confetti.className = 'confetti';
  confetti.style.position = 'relative';
  confetti.innerHTML = Array.from({ length: 50 }, (_, i) =>
    `<span class="dot" style="animation-delay:${i * 20}ms"></span>`
  ).join('');
  host.appendChild(confetti);
  setTimeout(() => host.removeChild(confetti), 2000);
};

export const triggerSuccessAnimation = () => {
  triggerConfetti();
};
