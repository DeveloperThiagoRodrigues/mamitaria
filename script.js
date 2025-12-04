document.addEventListener('DOMContentLoaded', () => {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  // duration = 4000ms (4 segundos) conforme pedido
  const DURATION = 4000;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // easeOutCubic
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  counters.forEach(counter => {
    const raw = counter.getAttribute('data-target') || '0';
    // mantém string original para detectar casas decimais
    const targetNum = parseFloat(raw.replace(',', '.')) || 0;
    const hasDecimal = raw.indexOf('.') !== -1 || raw.indexOf(',') !== -1;
    const prefix = counter.getAttribute('data-prefix') || '';

    // função que define o texto final respeitando formatação
    const formatValue = (val) => {
      if (hasDecimal) {
        // 1 casa decimal (ex.: 4.9)
        const v = (Math.round(val * 10) / 10).toFixed(1);
        return prefix + v;
      } else {
        // inteiro — formata com separador de milhar pt-BR
        const v = Math.floor(val).toLocaleString('pt-BR');
        return prefix + v;
      }
    };

    const runAnimation = () => {
      if (prefersReduced) {
        // preferência por reduzir movimento -> mostra valor final imediatamente
        counter.textContent = prefix + (hasDecimal ? targetNum.toFixed(1) : targetNum.toLocaleString('pt-BR'));
        return;
      }

      let startTime = null;
      const step = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / DURATION, 1);
        const eased = easeOutCubic(progress);
        const current = eased * targetNum;

        counter.textContent = formatValue(current);

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          // garante valor final exato
          counter.textContent = prefix + (hasDecimal ? targetNum.toFixed(1) : targetNum.toLocaleString('pt-BR'));
        }
      };

      requestAnimationFrame(step);
    };

    // só inicia quando o contador entra na viewport (50% visível)
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          runAnimation();
          obs.unobserve(entry.target); // roda apenas uma vez
        }
      });
    }, { threshold: 0.5 });

    io.observe(counter);
  });
});