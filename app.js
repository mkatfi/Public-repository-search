const API = 'https://api.github.com';
const BROKEN_API = 'https://api.github.invalid'; // a host that cannot resolve, used by the error demo
const DEMO_DELAY_MS = 4000;
const NO_MATCH_TERM = 'qzxjvkwpz2027';

const form = document.getElementById('form');
const input = document.getElementById('q');
const qError = document.getElementById('q-error');
const status = document.getElementById('status');
const content = document.getElementById('content');

let controller = null;

// ---------- helpers ----------
function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    const id = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(id);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

class HttpError extends Error {
  constructor(status, rateRemaining) {
    super('HTTP ' + status);
    this.status = status;
    this.rateRemaining = rateRemaining;
  }
}

// Turn a failure into a message that says what failed and what to do.
function describeError(err) {
  if (err instanceof HttpError) {
    if (err.status === 429 || (err.status === 403 && err.rateRemaining === '0')) {
      return { title: 'Search limit reached',
        text: 'GitHub allows only a few searches per minute without signing in. Wait about a minute, then search again.' };
    }
    if (err.status === 422) {
      return { title: 'GitHub could not read that search',
        text: 'The search term has characters or a format GitHub does not accept. Remove special characters and search again.' };
    }
    if (err.status >= 500) {
      return { title: 'GitHub is having problems',
        text: 'The search request reached GitHub, but GitHub returned a server error (' + err.status + '). Try again in a few minutes.' };
    }
    return { title: 'The search request was rejected',
      text: 'GitHub answered with error ' + err.status + '. Try again, and if it keeps happening, try a different search term.' };
  }
  return { title: 'Could not reach GitHub',
    text: 'The request did not get a response. Check your internet connection, then try again.' };
}

// ---------- state views ----------
function showLoading(q) {
  status.textContent = 'Searching GitHub for ' + q + '.';
  const panel = el('div', 'panel loading');
  panel.append(el('span', 'icon'));
  const body = el('div');
  body.append(el('h3', '', 'Searching for "' + q + '"'), el('p', '', 'Waiting for GitHub to answer. This usually takes a second or two.'));
  panel.append(body);

  const skeleton = el('ul', 'skeleton');
  skeleton.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 3; i++) skeleton.append(el('li'));

  content.replaceChildren(panel, skeleton);
  content.setAttribute('aria-busy', 'true');
}

function showError(q, err) {
  const { title, text } = describeError(err);
  status.textContent = 'Search failed. ' + title + '.';
  content.removeAttribute('aria-busy');

  const panel = el('div', 'panel error');
  panel.setAttribute('role', 'alert');
  const icon = el('span', 'icon', '!');
  icon.setAttribute('aria-hidden', 'true');
  const body = el('div');
  body.append(el('h3', '', title), el('p', '', text));
  const actions = el('div', 'actions');
  const retry = el('button', 'primary', 'Try again');
  retry.type = 'button';
  retry.addEventListener('click', () => runSearch(q)); // a normal request, not the forced failure
  actions.append(retry);
  body.append(actions);
  panel.append(icon, body);
  content.replaceChildren(panel);
}

function showEmpty(q) {
  status.textContent = 'Search finished. No repositories matched ' + q + '.';
  content.removeAttribute('aria-busy');

  const panel = el('div', 'panel empty');
  const icon = el('span', 'icon', '0');
  icon.setAttribute('aria-hidden', 'true');
  const body = el('div');
  body.append(
    el('h3', '', 'No repositories match "' + q + '"'),
    el('p', '', 'The search worked, but GitHub has no public repositories for this term.'),
    el('p', '', 'Try fewer words, a different spelling, or a more general term.')
  );
  panel.append(icon, body);
  content.replaceChildren(panel);
}

function showResults(q, data) {
  const nf = new Intl.NumberFormat();
  const shown = data.items.length;
  const msg = 'Showing ' + shown + ' of ' + nf.format(data.total_count) + ' repositories for "' + q + '"';
  status.textContent = msg + '.';
  content.removeAttribute('aria-busy');

  const summary = el('p', 'summary', msg);
  const list = el('ul', 'repos');
  for (const r of data.items) {
    const li = el('li', 'repo');
    const h3 = el('h3');
    const a = el('a', '', r.full_name);
    a.href = r.html_url;
    h3.append(a);
    li.append(h3);
    if (r.description) li.append(el('p', '', r.description));
    const meta = el('div', 'meta');
    meta.append(el('span', '', nf.format(r.stargazers_count) + ' stars'));
    if (r.language) meta.append(el('span', '', r.language));
    meta.append(el('span', '', 'Updated ' + new Date(r.updated_at).toLocaleDateString()));
    li.append(meta);
    list.append(li);
  }
  content.replaceChildren(summary, list);
}

// ---------- data ----------
async function runSearch(q, { delay = false, fail = false } = {}) {
  if (controller) controller.abort(); // a newer search replaces the one in flight
  controller = new AbortController();
  const { signal } = controller;

  showLoading(q);
  try {
    if (delay) await sleep(DEMO_DELAY_MS, signal);
    const base = fail ? BROKEN_API : API;
    const url = base + '/search/repositories?per_page=10&q=' + encodeURIComponent(q);
    const res = await fetch(url, { signal, headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new HttpError(res.status, res.headers.get('x-ratelimit-remaining'));
    const data = await res.json();
    if (data.total_count === 0) showEmpty(q);
    else showResults(q, data);
  } catch (err) {
    if (err.name === 'AbortError') return; // replaced by a newer search, so show nothing
    showError(q, err);
  }
}

// ---------- events ----------
form.addEventListener('submit', e => {
  e.preventDefault();
  const q = input.value.trim();
  if (!q) {
    qError.textContent = 'Enter a search term, for example "react".';
    qError.hidden = false;
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  qError.hidden = true;
  input.removeAttribute('aria-invalid');
  runSearch(q);
});

document.querySelectorAll('[data-demo]').forEach(btn => {
  btn.addEventListener('click', () => {
    const kind = btn.dataset.demo;
    qError.hidden = true;
    input.removeAttribute('aria-invalid');
    if (kind === 'loading') { input.value = 'react'; runSearch('react', { delay: true }); }
    if (kind === 'error') { input.value = 'react'; runSearch('react', { fail: true }); }
    if (kind === 'empty') { input.value = NO_MATCH_TERM; runSearch(NO_MATCH_TERM); }
  });
});

// Starting view: no search yet, so say what to do
content.replaceChildren(el('p', 'summary', 'Type a term and press Search to see repositories.'));
