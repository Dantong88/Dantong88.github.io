// Each lead paper has one citation, reused in the chronological list.
for (const link of document.querySelectorAll('.repeat')) {
  const paper = document.querySelector(link.hash);
  const entry = document.createElement('article');
  entry.className = 'citation';
  entry.append(...paper.querySelector('.citation').cloneNode(true).children);
  entry.querySelector('.summary').remove();
  link.replaceWith(entry);
}

const authorLists = new Map();
for (const authors of document.querySelectorAll('.authors')) {
  const extras = authors.querySelectorAll('.middle, .more');
  if (!extras.length) continue;

  const count = Array.from(extras).reduce((n, group) => n + group.textContent.split(',').length - 1, 0);
  const button = document.createElement('button');
  const ellipsis = document.createElement('span');
  ellipsis.className = 'ellipsis';
  ellipsis.textContent = ', …';
  authors.querySelector('.middle')?.before(ellipsis);
  const toggle = expanded => {
    for (const extra of extras) extra.hidden = !expanded;
    ellipsis.hidden = expanded;
    button.setAttribute('aria-expanded', expanded);
    button.textContent = expanded ? 'Show fewer' : '+' + count + ' more';
  };
  toggle(false);
  button.addEventListener('click', () => toggle(extras[0].hidden));
  authors.append(' ', button);
  authorLists.set(authors, toggle);
}

const search = document.querySelector('.search input');
const results = document.querySelector('.results');
const years = document.querySelectorAll('.year');
const papers = Array.from(document.querySelectorAll('.year article'), article => {
  const authors = article.querySelector('.authors');
  const names = authors.textContent.toLowerCase();
  const text = [article.querySelector('h3').textContent, names,
    article.querySelector('.venue').textContent].join(' ').toLowerCase();
  return { article, text, names, toggle: authorLists.get(authors) };
});
function filterPapers() {
  const value = search.value.trim().toLowerCase();
  let matches = 0;
  for (const { article, text, names, toggle } of papers) {
    article.hidden = !text.includes(value);
    toggle?.(value.length > 1 && names.includes(value));
    if (!article.hidden) matches++;
  }
  for (const year of years) year.hidden = !year.querySelector('article:not([hidden])');
  results.hidden = !value;
  results.textContent = matches ? matches + (matches === 1 ? ' paper' : ' papers') : 'No matching papers. Try another title, author, venue or year.';
}
search.parentElement.hidden = false;
search.addEventListener('input', filterPapers);
filterPapers();

// Each looping demo has its own pause button. Native controls work without JavaScript.
for (const video of document.querySelectorAll('video')) {
  const button = document.createElement('button');
  const title = video.closest('article').querySelector('h3').textContent;
  const label = () => {
    button.classList.toggle('playing', !video.paused);
    button.setAttribute('aria-label', (video.paused ? 'Play demo for ' : 'Pause demo for ') + title);
  };
  video.controls = false;
  video.addEventListener('play', label);
  video.addEventListener('pause', label);
  button.addEventListener('click', async () => {
    if (!video.paused) return video.pause();
    try {
      await video.play();
    } catch {
      button.remove();
      video.controls = true;
    }
  });
  label();
  video.after(button);
}

const sections = document.querySelectorAll('main section');
const nav = document.querySelectorAll('nav a:not(.mark)');
function updateNavigation() {
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const current = Array.from(sections).findLast(section =>
    section.getClientRects().length && (atEnd || section.getBoundingClientRect().top <= 130)
  );
  for (const link of nav) {
    if (link.hash === '#' + (current?.id || 'about')) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
window.addEventListener('hashchange', updateNavigation);
updateNavigation();
