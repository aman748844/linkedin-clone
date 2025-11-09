// Simple client app to talk to the API
async function api(path, method='GET', body=null){
  const opts = {method, headers: { 'Content-Type':'application/json' }, credentials: 'same-origin'};
  if(body) opts.body = JSON.stringify(body);
  const res = await fetch(path, opts);
  return res;
}

// Login
async function login(){
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const res = await api('/api/auth/login', 'POST', {email, password});
  if(res.ok){ window.location = '/feed.html'; }
  else{ const j = await res.json(); alert(j.error || 'Login failed'); }
}

// Signup
async function signup(){
  const name = document.getElementById('signupName').value;
  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;
  const res = await api('/api/auth/signup', 'POST', {name, email, password});
  if(res.ok){ window.location = '/feed.html'; }
  else{ const j = await res.json(); alert(j.error || 'Signup failed'); }
}

// On feed page load
async function initFeed(){
  // check logged in
  const meRes = await api('/api/auth/me');
  if(!meRes.ok){ window.location = '/'; return; }
  const me = await meRes.json();
  document.getElementById('userName').innerText = me.name || '';
  // fetch feed
  const feedRes = await api('/api/posts/feed');
  if(!feedRes.ok){ document.getElementById('feed').innerText = 'Could not load feed'; return; }
  const posts = await feedRes.json();
  const feed = document.getElementById('feed');
  feed.innerHTML = '';
  posts.forEach(p =>{
    const el = document.createElement('div'); el.className='card post';
    const author = document.createElement('div'); author.innerHTML = `<strong>${p.user.name}</strong>`;
    const meta = document.createElement('div'); meta.className='meta'; meta.innerText = new Date(p.createdAt).toLocaleString();
    const content = document.createElement('div'); content.innerText = p.content;
    el.appendChild(author); el.appendChild(meta); el.appendChild(content);
    feed.appendChild(el);
  });
}

async function createPost(){
  const content = document.getElementById('postContent').value;
  const res = await api('/api/posts/create','POST',{content});
  if(res.ok){ document.getElementById('postContent').value=''; initFeed(); }
  else { const j = await res.json(); alert(j.error || 'Could not create post'); }
}

async function logout(){
  await api('/api/auth/logout','POST');
  window.location = '/';
}

// auto-run on feed
if(window.location.pathname.endsWith('/feed.html')){
  window.addEventListener('DOMContentLoaded', initFeed);
}
