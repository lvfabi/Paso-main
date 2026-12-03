(() => {
  let active = null;
  const media = window.matchMedia?.('(max-width: 700px)');
  const mobile = () => Boolean(media?.matches);
  function mount(layout, guide, work) {
    const { el, button } = Paso.ui;
    let timer, generation = 0, lastMessage = '', target = null;
    const dock = el('aside', '', 'mobile-clara');
    dock.setAttribute('aria-label', 'Clara, su acompañante');
    const bubble = el('div', '', 'clara-bubble stack'); bubble.hidden = true;
    const title = el('strong', 'Clara le acompaña');
    const text = el('p'); text.setAttribute('role', 'status');
    const voice = el('p', '', 'clara-voice-status'); voice.setAttribute('role', 'status');
    const actions = el('div', '', 'clara-bubble-actions');
    function close(stop = true) {
      clearTimeout(timer); generation++;
      bubble.hidden = true; toggle.setAttribute('aria-expanded', 'false');
      dock.classList.remove('is-speaking');
      if (stop) Paso.hintPlayer.stop();
    }
    function schedule(delay = 9000) {
      clearTimeout(timer);
      timer = setTimeout(() => { if (dock.isConnected && !bubble.contains(document.activeElement)) close(); }, delay);
    }
    function show(message, speak = true) {
      if (!mobile() || !dock.isConnected) return;
      close(); lastMessage = message; text.textContent = message; voice.textContent = '';
      bubble.hidden = false; toggle.setAttribute('aria-expanded', 'true');
      const run = generation;
      const readingTime = Math.max(9000, Math.min(20000, message.split(/\s+/).length * 350));
      schedule(readingTime);
      if (speak) Paso.hintPlayer.read(message, state => {
        if (run !== generation || !dock.isConnected) return;
        dock.classList.toggle('is-speaking', state === 'playing');
        if (state === 'playing') clearTimeout(timer);
        if (state === 'idle') { dock.classList.remove('is-speaking'); schedule(1000); }
        if (state === 'error') { voice.textContent = 'La voz no está disponible. Puede leer el mensaje.'; schedule(readingTime); }
      });
    }
    actions.append(button('Escuchar otra vez', () => { target?.focus({ preventScroll: true }); show(lastMessage); }), button('Seguir corrigiendo', () => {
      close(); target?.focus({ preventScroll: true });
    }));
    const more = button('Ver más ayuda', () => {
      close(); layout.classList.add('mobile-guide-open');
      guide.scrollIntoView({ block: 'start', behavior: 'instant' });
      guide.querySelector('.request-hint')?.focus({ preventScroll: true });
    });
    bubble.append(title, text, voice, actions, more);
    bubble.addEventListener('focusin', () => clearTimeout(timer));
    bubble.addEventListener('focusout', () => { queueMicrotask(() => { if (!bubble.contains(document.activeElement)) schedule(); }); });
    const toggle = button('', () => {
      if (!bubble.hidden) close();
      else show(lastMessage || guide.querySelector('.guide-direction')?.textContent || 'Estoy aquí para acompañarle. Puede pedir una pista.');
    }, 'clara-circle');
    toggle.setAttribute('aria-label', 'Abrir o cerrar el mensaje de Clara'); toggle.setAttribute('aria-expanded', 'false');
    toggle.append(Paso.clara.portrait());
    const caption = el('span', 'Clara', 'clara-circle-label'); toggle.append(caption);
    dock.append(bubble, toggle); layout.append(dock);
    function position() {
      const bottom = document.querySelector('.bottom-menu');
      const height = bottom?.getBoundingClientRect().height || 80;
      dock.style.setProperty('--clara-bottom', `${height + 12}px`);
    }
    position();
    const observer = window.ResizeObserver ? new ResizeObserver(position) : null;
    const navigation = document.querySelector('.bottom-menu');
    if (navigation) observer?.observe(navigation);
    layout.addEventListener('paso-error', () => queueMicrotask(() => {
      if (!mobile() || !dock.isConnected) return;
      const error = [...work.querySelectorAll('.error, .choice-feedback')].find(node => node.textContent.trim());
      target = work.querySelector('[aria-invalid="true"]') || document.activeElement;
      if (error) { show(error.textContent); Paso.clara.gesture('review'); }
    }));
    work.addEventListener('input', () => close());
    const resized = () => close();
    media?.addEventListener('change', resized);
    active = {
      open: () => { if (!mobile() || !dock.isConnected) return false; show(lastMessage || guide.querySelector('.guide-direction')?.textContent || 'Puede pedir ayuda cuando la necesite.'); return true; },
      dispose: () => { close(); observer?.disconnect(); media?.removeEventListener('change', resized); }
    };
    return dock;
  }
  Paso.mobileClara = { mount, open: () => active?.open() ?? false, cleanup: () => { active?.dispose(); active = null; } };
})();
