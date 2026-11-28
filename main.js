// Council landing page: console replay + copy buttons. No dependencies.

/* ---------- Copy buttons (Invoker Commands, with click fallback) ---------- */
const timers = new WeakMap();
let lastMessage = '';

function report(button, ok) {
  const tip = button.nextElementSibling; // the role="status" bubble
  clearTimeout(timers.get(button));
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');
  let message = ok ? 'Copied' : 'Copy failed';
  if (message === lastMessage) message += ' '; // so VoiceOver re-announces it
  lastMessage = message;
  tip.textContent = '';
  void button.offsetWidth;
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  requestAnimationFrame(() => (tip.textContent = message));
  timers.set(button, setTimeout(() => {
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');
    tip.textContent = '';
  }, 2000));
}

async function copy(button, target) {
  const text = target.innerText.trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    report(button, true);
  } catch {
    report(button, false);
  }
}

if ('CommandEvent' in window) {
  // `command` events do not bubble, so listen in the capture phase.
  document.addEventListener('command', (event) => {
    if (event.command === '--copy') copy(event.source, event.target);
  }, true);
} else {
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented) return;
    const button = event.target.closest('button[command="--copy"]');
    if (!button) return;
    const target = document.getElementById(button.getAttribute('commandfor'));
    if (target) copy(button, target);
  });
}

/* ---------- Console replay ---------- */
// The static log in the HTML is the reduced-motion and no-JS view.
// With motion allowed, it is replayed line by line on a loop, with a Pause control (WCAG 2.2.2).
(function consoleReplay() {
  const stream = document.getElementById('stream');
  const toggle = document.getElementById('console-toggle');
  const stateEl = document.getElementById('console-state');
  const progress = document.getElementById('console-progress');
  const rail = new Map([...document.querySelectorAll('.rail li')].map((li) => [li.dataset.agent, li]));
  if (!stream || !toggle) return;

  const lines = [...stream.children];
  const lastIndexOf = new Map();
  lines.forEach((li, i) => lastIndexOf.set(li.dataset.agent, i));

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) {
    setRail(lines.length);
    stateEl.textContent = 'adjourned';
    return;
  }

  toggle.hidden = false;
  let index = 0;
  let timer = 0;
  let paused = false;
  let visible = true;

  function setRail(upTo) {
    for (const [agent, li] of rail) {
      const last = lastIndexOf.get(agent) ?? -1;
      const first = lines.findIndex((l) => l.dataset.agent === agent);
      const live = upTo > first && upTo <= last;
      const done = upTo > last;
      li.classList.toggle('is-live', live);
      li.classList.toggle('is-done', done);
      li.querySelector('.rail-state').textContent = done ? 'done' : live ? 'streaming' : 'idle';
    }
  }

  function render() {
    stream.replaceChildren(...lines.slice(0, index));
    setRail(index);
    progress.style.scale = `${index / lines.length} 1`;
    stateEl.textContent = index >= lines.length ? 'adjourned' : paused ? 'paused' : 'deliberating';
  }

  function step() {
    if (paused || !visible) return;
    if (index >= lines.length) {
      index = 0; // restart the session after a beat
      render();
      timer = setTimeout(step, 900);
      return;
    }
    const line = lines[index++];
    line.classList.add('is-new');
    stream.append(line);
    stream.scrollTop = stream.scrollHeight;
    setRail(index);
    progress.style.scale = `${index / lines.length} 1`;
    stateEl.textContent = index >= lines.length ? 'adjourned' : 'deliberating';
    const delay = index >= lines.length ? 4200 : line.dataset.agent === 'council' ? 700 : 520 + Math.random() * 520;
    timer = setTimeout(step, delay);
  }

  function schedule() {
    clearTimeout(timer);
    if (!paused && visible) timer = setTimeout(step, 350);
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.textContent = paused ? 'Play' : 'Pause';
    stateEl.textContent = paused ? 'paused' : index >= lines.length ? 'adjourned' : 'deliberating';
    schedule();
  });

  // Stop the loop while the console is off screen.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(stream);

  // If the user turns on reduced motion mid-visit, stop and show the full log.
  reduce.addEventListener('change', () => {
    if (!reduce.matches) return;
    clearTimeout(timer);
    paused = true;
    toggle.hidden = true;
    index = lines.length;
    render();
  });

  index = 0;
  render();
  schedule();
})();
