let currentUser = null;
let isRegister = false;

const authCard = document.getElementById('auth-card');
const editorCard = document.getElementById('editor-card');
const authStatus = document.getElementById('auth-status');
const authForm = document.getElementById('auth-form');
const authError = document.getElementById('auth-error');
const nameInput = document.getElementById('name');
const toggleAuth = document.getElementById('toggle-auth');
const postsList = document.getElementById('posts-list');

toggleAuth.addEventListener('click', () => {
  isRegister = !isRegister;
  nameInput.classList.toggle('hidden', !isRegister);
  document.getElementById('auth-title').textContent = isRegister ? 'Register' : 'Login';
  document.getElementById('auth-submit').textContent = isRegister ? 'Create Account' : 'Login';
  toggleAuth.textContent = isRegister ? 'Already have an account? Login' : 'Need an account? Register';
  authError.textContent = '';
});

authForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  authError.textContent = '';
  const payload = {
    email: document.getElementById('email').value,
    password: document.getElementById('password').value,
  };
  if (isRegister) payload.name = nameInput.value;

  const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) return (authError.textContent = data.error || 'Auth failed');

  authForm.reset();
  await refreshSession();
});

async function refreshSession() {
  const res = await fetch('/api/auth/me');
  const data = await res.json();
  currentUser = data.user;

  if (currentUser) {
    authCard.classList.add('hidden');
    editorCard.classList.remove('hidden');
    authStatus.innerHTML = `<span>Hi, ${escapeHtml(currentUser.name)}</span> <button id="logout-btn" class="secondary">Logout</button>`;
    document.getElementById('logout-btn').addEventListener('click', async () => {
      await fetch('/api/auth/logout', { method: 'POST' });
      await refreshSession();
    });
  } else {
    authCard.classList.remove('hidden');
    editorCard.classList.add('hidden');
    authStatus.textContent = 'Guest';
  }
  await loadPosts();
}

document.getElementById('post-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('editing-id').value;
  const body = {
    title: document.getElementById('post-title').value,
    content: document.getElementById('post-content').value,
  };
  const url = id ? `/api/posts/${id}` : '/api/posts';
  const method = id ? 'PUT' : 'POST';

  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (res.ok) {
    resetEditor();
    await loadPosts();
  }
});

document.getElementById('cancel-edit').addEventListener('click', resetEditor);

function resetEditor() {
  document.getElementById('post-form').reset();
  document.getElementById('editing-id').value = '';
  document.getElementById('editor-title').textContent = 'Write a Post';
  document.getElementById('cancel-edit').classList.add('hidden');
}

async function loadPosts() {
  const res = await fetch('/api/posts');
  const posts = await res.json();
  postsList.innerHTML = posts.map((p) => {
    const isOwner = currentUser && currentUser.id === p.user_id;
    return `
      <article class="card" data-id="${p.id}">
        <h3>${escapeHtml(p.title)}</h3>
        <div class="meta">By ${escapeHtml(p.author_name)} • ${new Date(p.created_at).toLocaleString()}</div>
        <p>${escapeHtml(p.content)}</p>
        ${isOwner ? `
          <div class="row">
            <button type="button" class="edit-btn">Edit</button>
            <button type="button" class="secondary delete-btn">Delete</button>
          </div>` : ''}
      </article>
    `;
  }).join('') || '<p class="meta">No posts yet.</p>';

  posts.forEach((p) => {
    const article = postsList.querySelector(`article[data-id="${p.id}"]`);
    if (!article) return;

    const editBtn = article.querySelector('.edit-btn');
    if (editBtn) {
      editBtn.addEventListener('click', () => startEdit(p.id, p.title, p.content));
    }

    const deleteBtn = article.querySelector('.delete-btn');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', () => deletePost(p.id));
    }
  });
}

function startEdit(id, title, content) {
  document.getElementById('editing-id').value = id;
  document.getElementById('post-title').value = title;
  document.getElementById('post-content').value = content;
  document.getElementById('editor-title').textContent = 'Edit Post';
  document.getElementById('cancel-edit').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function deletePost(id) {
  await fetch(`/api/posts/${id}`, { method: 'DELETE' });
  await loadPosts();
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[m]));
}

refreshSession();