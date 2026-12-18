/* ============================================================
   Triple 7 Holdings — services and commodities explorer (home)
   ------------------------------------------------------------
   Eight services down the left, a stage on the right that changes
   with them. Hovering or focusing a service previews it on the
   stage; choosing one locks it in and offers the enquiry.

   The choice is carried into the enquiry form already on the page:
   the "I'm interested in" select is set to the nearest existing
   option and the message is opened with the service named. Nothing
   a visitor has typed is overwritten.
   ============================================================ */
(() => {
  const root = document.querySelector('.services-explorer');
  if (!root) return;

  const items = [...root.querySelectorAll('[data-service]')];
  const stageNo = root.querySelector('[data-stage-no]');
  const stageName = root.querySelector('[data-stage-name]');
  const stage = root.querySelector('.services-stage');
  const go = root.querySelector('[data-service-go]');
  if (!items.length || !stage) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasHover = matchMedia('(hover: hover)').matches;

  const form = document.querySelector('#inquiry form');
  const select = form && form.querySelector('[name="interest"]');
  const message = form && form.querySelector('[name="message"]');
  let touched = false;
  if (message) message.addEventListener('input', () => { touched = true; });

  let chosen = 0;      // what the visitor has actually selected
  let shown = -1;      // what the stage is currently displaying
  let swapTimer;

  function paint(i) {
    if (i === shown) return;
    shown = i;
    const name = items[i].querySelector('.service-name').textContent;

    const write = () => {
      stageNo.textContent = String(i + 1).padStart(2, '0');
      stageName.textContent = name;
      go.textContent = 'Enquire about ' + name;
      stage.classList.remove('is-swapping');
    };

    clearTimeout(swapTimer);
    if (reduced) { write(); return; }
    stage.classList.add('is-swapping');
    swapTimer = setTimeout(write, 160);   // let the old text clear first
  }

  function choose(i) {
    chosen = i;
    items.forEach((el, n) => el.setAttribute('aria-pressed', String(n === i)));
    paint(i);
  }

  items.forEach((item, i) => {
    item.addEventListener('click', () => choose(i));
    item.addEventListener('focus', () => paint(i));
    item.addEventListener('blur', () => paint(chosen));
    if (hasHover) {
      item.addEventListener('mouseenter', () => paint(i));
      item.addEventListener('mouseleave', () => paint(chosen));
    }
    /* Arrow keys walk the list, Home/End jump to the ends. */
    item.addEventListener('keydown', e => {
      const map = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      let next = null;
      if (e.key in map) next = (i + map[e.key] + items.length) % items.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = items.length - 1;
      if (next === null) return;
      e.preventDefault();
      items[next].focus();
      choose(next);
    });
  });

  /* The link still works as a plain #inquiry jump, so this degrades
     to an ordinary anchor if the script never runs. */
  go.addEventListener('click', () => {
    const name = items[chosen].querySelector('.service-name').textContent;
    const interest = items[chosen].dataset.interest;
    if (select) {
      const match = [...select.options].find(o => o.textContent.trim() === interest);
      if (match) select.value = match.value || match.textContent;
    }
    if (message && !touched && !message.value.trim()) {
      message.value = 'Enquiry about ' + name + ': ';
    }
  });

  choose(0);
})();
