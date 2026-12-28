import { beat, liveSeconds, duration } from './landing.js';
import { starter, advance, sync } from './game.js';

// The live clock interpolates between simulation updates. Replay has its own
// wall clock, so scrubbing a memory can never award a second chest.
export function landingUI({ world, game, speed, onChange, save, ring }) {
  const hud = document.createElement('section');
  hud.id = 'river-hud';
  hud.hidden = true;
  document.querySelector('#world').append(hud);
  hud.innerHTML = `
 <div class="river-top"><span id="river-mode">Live quest</span><span id="river-count"></span></div>
 <div class="river-controls">
 <div class="river-text"><strong id="river-caption"></strong>
 <div id="river-life" aria-label="Rat health"><i></i><i></i><i></i></div>
 <small id="river-note"></small></div>
 <button type="button" id="river-speed" title="Change replay speed">4×</button>
 <button id="river-action"  type="button"></button>
 <button id="river-close" type="button" aria-label="Exit replay">✕</button>
 </div>
 <input type="range" id="river-scrub" min="0" max="120" step="0.1" aria-label="Replay position">
 <progress id="river-meter" max="120"></progress>`;
  const el = (id) => hud.querySelector('#river-' + id);
  const scrub = el('scrub'),
    action = el('action');
  let playback = 4,
    mode = '',
    base = 0,
    since = 0,
    paused = false,
    finishAt = 0,
    seen = null,
    lastCue = -1;
  const now = () => performance.now() / 1000;
  function seconds() {
    if (mode === 'replay')
      return Math.min(duration, base + (paused ? 0 : (now() - since) * playback));
    if (mode === 'finish') return duration;
    const s = game(),
      live = liveSeconds(s?.parties[0]);
    if (live === null) return null;
    return Math.min(duration, live + (Math.max(0, Date.now() - s.stamp) / 1000) * speed());
  }
  function show(next) {
    if (mode !== next) {
      mode = next;
      lastCue = -1;
      hud.hidden = !mode;
      document.querySelector('#world').classList.toggle('watching', !!mode);
      hud.classList.toggle('replaying', mode === 'replay');
      if (!mode) world?.watch(null);
    }
    if (mode) {
      world?.watch({ hero: game().parties[0].members[0], seconds });
      paint();
    }
  }
  function replay() {
    paused = false;
    base = 0;
    since = now();
    show('replay');
    if (hud.getBoundingClientRect().top < 0)
      document.querySelector('#world').scrollIntoView({ block: 'start' });
  }
  function refresh(draft) {
    const s = game();
    if (draft || !s) {
      seen = null;
      show('');
      return;
    }
    const live = liveSeconds(s.parties[0]);
    if (mode === 'replay') return;
    if (live !== null) {
      seen = live;
      show('live');
      return;
    }
    if (seen !== null && s.chapter >= 2) {
      seen = null;
      if (s.chapter === 2) finishAt = now() + 5;
    }
    show(now() < finishAt && s.chapter === 2 ? 'finish' : '');
  }
  function paint() {
    if (!mode) return;
    const t = seconds();
    if (t === null) return;
    const { phase, caption, hits, rats, wave, local } = beat(t);
    const fighting = phase === 'fight';
    if (mode === 'finish' && now() >= finishAt) {
      show('');
      return;
    }
    const replaying = mode === 'replay',
      end = t >= duration;
    const cue = fighting ? 1 + wave * 3 + hits : t < 30 ? 0 : 19;
    if (lastCue !== -1 && cue > lastCue && fighting && hits && mode === 'live') ring();
    lastCue = cue;
    el('mode').textContent = replaying ? 'Replay' : end ? 'Quest complete' : 'Light the Landing';
    el('caption').textContent = caption;
    el('count').textContent = t < 30 ? 'Ferry lamp  0 / 1' : 'Rats  ' + rats + ' / 6';
    el('life').hidden = !fighting;
    Array.from(el('life').children).forEach((x, i) => x.classList.toggle('lost', i >= 3 - hits));
    el('note').textContent = fighting
      ? ''
      : end
        ? '20 XP  •  ' + starter[game().weapon]
        : phase === 'chest'
          ? 'All six rats cleared'
          : phase === 'lamp'
            ? 'Kindling the ferry light'
            : 'Following the towpath';
    action.textContent = replaying
      ? end
        ? 'Replay'
        : paused
          ? 'Play'
          : 'Pause'
      : end
        ? 'Done'
        : t < 23
          ? 'Hurry'
          : t < 30
            ? 'Light lamp'
            : fighting
              ? hits === 3
                ? 'Next'
                : 'Strike'
              : 'Open';
    if (!replaying) {
      const left =
        t < 23 ? 23 - t : t < 30 ? 30 - t : fighting ? [3, 7, 11, 14][hits] - local : 120 - t;
      action.disabled = !end && left < 1;
      action.title = end ? 'Return to Wickbank' : 'Skip to just before the next action';
    } else {
      action.disabled = false;
      action.title = action.textContent;
      if (document.activeElement !== scrub || !paused) scrub.value = t;
    }
    el('meter').value = t;
    const progress = document.querySelector('#rat-progress');
    if (progress) progress.textContent = rats + ' / 6';
  }
  el('speed').onclick = () => {
    base = seconds();
    since = now();
    playback = playback === 4 ? 1 : playback * 2;
    el('speed').textContent = playback + '×';
  };
  action.onclick = () => {
    if (mode === 'replay') {
      base = seconds();
      since = now();
      if (base >= duration) {
        paused = false;
        base = 0;
      } else paused = !paused;
      paint();
    } else if (mode === 'finish') {
      finishAt = 0;
      show('');
    } else if (mode === 'live') {
      const s = game();
      sync(s, Date.now(), speed());
      const t = liveSeconds(s.parties[0]);
      if (t !== null) {
        const { hits, local, phase } = beat(t);
        const gap =
          t < 23
            ? 23 - t
            : t < 30
              ? 30 - t
              : phase === 'fight'
                ? [3, 7, 11, 14][hits] - local
                : duration - t;
        // Leave a wind-up so even a manually triggered hit is visible.
        advance(s, Math.max(0, gap - 0.8));
      }
      save();
      onChange();
    }
  };
  scrub.oninput = () => {
    base = Number(scrub.value);
    since = now();
    paused = true;
    paint();
  };
  el('close').onclick = () => {
    finishAt = 0;
    show('');
    onChange();
  };
  setInterval(paint, 100);
  return { refresh, replay };
}
