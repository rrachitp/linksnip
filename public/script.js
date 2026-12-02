const form = document.getElementById('shorten-form');
const errorBox = document.getElementById('error');
const resultBox = document.getElementById('result');
const shortUrlLink = document.getElementById('short-url');
const linksBody = document.getElementById('links-body');
const emptyText = document.getElementById('empty');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorBox.hidden = true;

  const body = {
    url: document.getElementById('url').value,
    alias: document.getElementById('alias').value.trim() || undefined,
    expiresInDays: document.getElementById('expiry').value || undefined,
  };

  const res = await fetch('/api/shorten', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();

  if (!res.ok) {
    errorBox.textContent = data.error;
    errorBox.hidden = false;
    return;
  }

  shortUrlLink.href = data.shortUrl;
  shortUrlLink.textContent = data.shortUrl;
  resultBox.hidden = false;
  form.reset();
  loadLinks();
});

document.getElementById('copy-btn').addEventListener('click', async (event) => {
  await navigator.clipboard.writeText(shortUrlLink.textContent);
  event.target.textContent = 'Copied!';
  setTimeout(() => (event.target.textContent = 'Copy'), 1500);
});

document.getElementById('refresh-btn').addEventListener('click', loadLinks);

async function deleteLink(code) {
  await fetch(`/api/links/${code}`, { method: 'DELETE' });
  loadLinks();
}

function cell(text, className) {
  const td = document.createElement('td');
  td.textContent = text;
  if (className) td.className = className;
  return td;
}

async function loadLinks() {
  const res = await fetch('/api/links?limit=20');
  const links = await res.json();

  linksBody.innerHTML = '';
  emptyText.hidden = links.length > 0;

  links.forEach((link) => {
    const row = document.createElement('tr');

    const shortCell = document.createElement('td');
    const anchor = document.createElement('a');
    anchor.href = link.shortUrl;
    anchor.target = '_blank';
    anchor.textContent = `/${link.code}`;
    shortCell.appendChild(anchor);

    const original = cell(link.originalUrl, 'original');
    original.title = link.originalUrl;

    const isExpired = link.expiresAt && new Date(link.expiresAt) <= new Date();
    const expiry = link.expiresAt ? new Date(link.expiresAt).toLocaleDateString() : 'Never';
    const expiryCell = cell(isExpired ? 'Expired' : expiry, isExpired ? 'badge-expired' : '');

    const actionCell = document.createElement('td');
    const delBtn = document.createElement('button');
    delBtn.className = 'danger';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', () => deleteLink(link.code));
    actionCell.appendChild(delBtn);

    row.append(shortCell, original, cell(link.clicks), expiryCell, actionCell);
    linksBody.appendChild(row);
  });
}

loadLinks();
