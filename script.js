// === State Management with LocalStorage ===
let state = {
  darkMode: localStorage.getItem('darkMode') === 'true',
  likes: JSON.parse(localStorage.getItem('likes')) || {},
  savedPosts: JSON.parse(localStorage.getItem('savedPosts')) || [],
  createdPosts: JSON.parse(localStorage.getItem('createdPosts')) || []
};

function saveState() {
  localStorage.setItem('darkMode', state.darkMode);
  localStorage.setItem('likes', JSON.stringify(state.likes));
  localStorage.setItem('savedPosts', JSON.stringify(state.savedPosts));
  localStorage.setItem('createdPosts', JSON.stringify(state.createdPosts));
}

// === Initialization ===
document.addEventListener('DOMContentLoaded', () => {
  // Apply Dark Mode
  if (state.darkMode) {
    document.body.classList.add('dark');
    const icon = document.querySelector('#darkModeBtn i');
    if (icon) {
      icon.classList.remove('bi-moon-fill');
      icon.classList.add('bi-sun-fill', 'text-warning');
    }
  }

  // Apply Likes to pre-rendered HTML posts
  document.querySelectorAll('.like-btn').forEach(btn => {
    const postId = btn.getAttribute('data-post-id');
    if (postId && state.likes[postId]) {
      btn.classList.add('liked');
      const icon = btn.querySelector('i');
      if(icon) icon.classList.replace('bi-heart', 'bi-heart-fill');
    }
  });

  // Render Created Posts
  renderAllCreatedPosts();
  renderSavedPosts();
  
  // Post Input Validation Tracker
  const postInput = document.getElementById('createPostInput');
  const charCounter = document.getElementById('charCounter');
  if(postInput && charCounter) {
    postInput.addEventListener('input', function() {
      const remaining = 280 - this.value.length;
      charCounter.innerText = remaining;
      if(remaining < 0) {
        charCounter.classList.add('text-danger');
      } else {
        charCounter.classList.remove('text-danger');
      }
    });
  }
});

function renderAllCreatedPosts() {
  const homeFeed = document.getElementById('homeFeedArea');
  const profileFeed = document.getElementById('userPostsArea');
  
  if (profileFeed && state.createdPosts.length > 0) {
    const emptyMsg = document.getElementById('emptyProfileMsg');
    if(emptyMsg) emptyMsg.style.display = 'none';
  }
  
  state.createdPosts.forEach(post => {
    if(homeFeed) homeFeed.insertAdjacentHTML('afterbegin', createPostHTML(post, 'home'));
    if(profileFeed) profileFeed.insertAdjacentHTML('afterbegin', createPostHTML(post, 'profile'));
  });
}

// === View Toggling (SPA Logic) ===
function showView(viewId) {
  const views = ['home', 'profile', 'notifications', 'settings', 'saved', 'messages'];
  views.forEach(v => {
    const el = document.getElementById('view-' + v);
    if(el) el.style.display = 'none';
    const navEl = document.getElementById('nav-' + v);
    if(navEl) navEl.classList.remove('active');
    const mobEl = document.getElementById('mob-nav-' + v);
    if(mobEl) mobEl.classList.remove('active');
  });
  
  const targetView = document.getElementById('view-' + viewId);
  if(targetView) targetView.style.display = 'block';
  
  const navTarget = document.getElementById('nav-' + viewId);
  if(navTarget) navTarget.classList.add('active');
  
  const mobTarget = document.getElementById('mob-nav-' + viewId);
  if(mobTarget) mobTarget.classList.add('active');
  
  document.querySelectorAll('.sidebar-item').forEach(item => item.classList.remove('active'));
  const sidebarItems = document.querySelectorAll('.sidebar-item');
  if(viewId === 'home' && sidebarItems[0]) sidebarItems[0].classList.add('active');
  if(viewId === 'profile' && sidebarItems[1]) sidebarItems[1].classList.add('active');
  if(viewId === 'saved' && sidebarItems[2]) sidebarItems[2].classList.add('active');
  if(viewId === 'messages' && sidebarItems[3]) sidebarItems[3].classList.add('active');
  
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// === Toast Notification System ===
function showToast(message) {
  const toastEl = document.getElementById('systemToast');
  if(!toastEl) return;
  document.getElementById('toastMessage').innerText = message;
  const toast = new bootstrap.Toast(toastEl);
  toast.show();
}

// === Dark Mode Toggle ===
const darkModeBtn = document.getElementById('darkModeBtn');
if(darkModeBtn) {
  darkModeBtn.addEventListener('click', function() {
    document.body.classList.toggle('dark');
    state.darkMode = document.body.classList.contains('dark');
    saveState();
    
    const icon = this.querySelector('i');
    if(state.darkMode) {
      icon.classList.remove('bi-moon-fill');
      icon.classList.add('bi-sun-fill', 'text-warning');
      showToast('Dark Mode Enabled');
    } else {
      icon.classList.remove('bi-sun-fill', 'text-warning');
      icon.classList.add('bi-moon-fill');
      showToast('Light Mode Enabled');
    }
  });
}

// === Post Confirmation & Actions ===
let currentPostToDelete = null;

function requestHidePost(btn) {
  currentPostToDelete = btn.closest('.post');
  const modal = new bootstrap.Modal(document.getElementById('confirmModal'));
  modal.show();
}

function confirmHidePost() {
  if (currentPostToDelete) {
    currentPostToDelete.style.opacity = '0';
    currentPostToDelete.style.transform = 'scale(0.95)';
    setTimeout(() => {
      currentPostToDelete.style.display = 'none';
      currentPostToDelete = null;
      showToast('Post hidden successfully.');
    }, 300);
  }
  const modalEl = document.getElementById('confirmModal');
  const modal = bootstrap.Modal.getInstance(modalEl);
  if(modal) modal.hide();
}

// === Like Buttons ===
document.addEventListener('click', function(e) {
  const btn = e.target.closest('.like-btn');
  if (!btn) return;
  
  const icon = btn.querySelector('i');
  const post = btn.closest('.post');
  const countSpan = post.querySelector('.like-count');
  const postId = btn.getAttribute('data-post-id');
  
  if (btn.classList.contains('liked')) {
    btn.classList.remove('liked');
    icon.classList.replace('bi-heart-fill', 'bi-heart');
    if(countSpan) countSpan.innerText = parseInt(countSpan.innerText) - 1;
    if(postId) {
      state.likes[postId] = false;
      saveState();
    }
  } else {
    btn.classList.add('liked');
    icon.classList.replace('bi-heart', 'bi-heart-fill');
    if(countSpan) countSpan.innerText = parseInt(countSpan.innerText) + 1;
    if(postId) {
      state.likes[postId] = true;
      saveState();
    }
  }
});

// === Saved Posts Logic ===
function savePostToStorage(postId) {
  if (!state.savedPosts.includes(postId)) {
    state.savedPosts.push(postId);
    saveState();
    renderSavedPosts();
    showToast('Post saved to your collection!');
  } else {
    showToast('Post is already saved.');
  }
}

function renderSavedPosts() {
  const container = document.getElementById('savedPostsArea');
  if (!container) return;
  
  if (state.savedPosts.length === 0) {
    container.innerHTML = `
      <div class="alert alert-secondary border-0 text-center py-5 rounded-4">
        <i class="bi bi-collection fs-1 text-muted d-block mb-3"></i>
        <h5>No Saved Posts Yet</h5>
        <p class="text-muted">When you save posts, they will appear here.</p>
      </div>`;
    return;
  }
  
  let html = '';
  state.savedPosts.forEach(id => {
    html += `
      <div class="premium-card p-3 d-flex align-items-center gap-3">
        <div class="avatar bg-primary text-white d-flex align-items-center justify-content-center"><i class="bi bi-bookmark-fill"></i></div>
        <div class="flex-grow-1">
          <h6 class="mb-1">Saved Post #${id}</h6>
          <small class="text-muted">Saved recently</small>
        </div>
        <button class="btn btn-outline-danger btn-sm rounded-pill" onclick="removeSavedPost(${id})">Unsave</button>
      </div>
    `;
  });
  container.innerHTML = html;
}

function removeSavedPost(id) {
  state.savedPosts = state.savedPosts.filter(p => p !== id);
  saveState();
  renderSavedPosts();
  showToast('Post removed from saved collection.');
}

// === Comment Toggling & Submission ===
document.addEventListener('click', function(e) {
  const commentBtn = e.target.closest('.comment-btn');
  if (commentBtn) {
    const post = commentBtn.closest('.post');
    const commentSection = post.querySelector('.comment-section');
    if (commentSection.style.display === 'none') {
      commentSection.style.display = 'block';
      const input = commentSection.querySelector('input');
      if(input) input.focus();
    } else {
      commentSection.style.display = 'none';
    }
  }

  const submitBtn = e.target.closest('.submit-comment');
  if (submitBtn) {
    const input = submitBtn.previousElementSibling;
    const text = input.value.trim();
    if (!text) {
      showToast('Comment cannot be empty.');
      return;
    }

    const list = submitBtn.closest('.comment-section').querySelector('.comments-list');
    const countSpan = submitBtn.closest('.post').querySelector('.comment-count');
    
    const commentHTML = `
      <div class="d-flex gap-2 mb-2">
        <img src="assets/avatar_ali.png" class="avatar avatar-sm" style="width: 30px; height: 30px;">
        <div class="bg-white p-2 rounded shadow-sm w-100" style="font-size: 0.9rem;">
          <strong>Ali Ahmed</strong> <br> ${text}
        </div>
      </div>
    `;
    list.insertAdjacentHTML('beforeend', commentHTML);
    input.value = '';
    
    if(countSpan) countSpan.innerText = parseInt(countSpan.innerText) + 1;
    showToast('Comment posted!');
  }
});

// Allow Enter key to submit comment
document.addEventListener('keypress', function(e) {
  if (e.target.classList.contains('comment-input') && e.key === 'Enter') {
    e.target.nextElementSibling.click();
  }
});


// === Hide/Show All Sponsored Posts ===
let adsHidden = false;
const hideAdsToggle = document.getElementById('hideAdsToggle');
if(hideAdsToggle) {
  hideAdsToggle.addEventListener('click', function() {
    const ads = document.querySelectorAll('.ad-post');
    
    ads.forEach(ad => {
      ad.style.display = adsHidden ? 'block' : 'none';
      ad.style.opacity = '1';
      ad.style.transform = 'scale(1)';
    });
    
    adsHidden = !adsHidden;
    
    if (adsHidden) {
      this.innerHTML = '<i class="bi bi-eye"></i> Show Ads';
      this.classList.replace('btn-outline-primary', 'btn-primary');
      showToast('All Sponsored content hidden');
    } else {
      this.innerHTML = '<i class="bi bi-eye-slash"></i> Hide Ads';
      this.classList.replace('btn-primary', 'btn-outline-primary');
      showToast('Sponsored content visible');
    }
  });
}

// === Hide Individual Ads ===
document.addEventListener('click', function(e) {
  const hideBtn = e.target.closest('.hideAd');
  if (hideBtn) {
    const adPost = hideBtn.closest('.ad-post');
    adPost.style.opacity = '0';
    adPost.style.transform = 'scale(0.95)';
    setTimeout(() => {
      adPost.style.display = 'none';
      showToast('Advertisement Hidden');
    }, 300);
  }
});

// === Feed Filter ===
const feedFilter = document.getElementById('feedFilter');
if(feedFilter) {
  feedFilter.addEventListener('change', function() {
    const filterValue = this.value;
    const feedContainer = document.getElementById('homeFeedArea');
    const posts = Array.from(feedContainer.querySelectorAll('.post'));
    
    // Skeleton loader simulation
    feedContainer.style.opacity = '0.3';
    
    setTimeout(() => {
      posts.forEach(p => p.style.display = 'block'); // reset
      
      if (filterValue === 'friends') {
        posts.forEach(p => {
          if(!p.classList.contains('friend-post')) p.style.display = 'none';
        });
        showToast('Feed filtered to Friends First');
      } else if (filterValue === 'recent') {
        // Simulate sorting by reversing the DOM order
        posts.reverse().forEach(p => feedContainer.appendChild(p));
        showToast('Feed sorted by Most Recent');
      } else {
        showToast('Showing all posts');
      }
      feedContainer.style.opacity = '1';
    }, 400);
  });
}

// === Create Post Logic ===
function submitPost() {
  const input = document.getElementById('createPostInput');
  const text = input.value.trim();
  
  if (!text) {
    showToast('Please write something to post.');
    return;
  }
  if (text.length > 280) {
    showToast('Post exceeds 280 characters limit.');
    return;
  }
  
  input.value = '';
  document.getElementById('charCounter').innerText = '280';
  
  const newPostObj = {
    id: 'user_' + Date.now(),
    text: text,
    date: new Date().toISOString()
  };
  
  state.createdPosts.unshift(newPostObj);
  saveState();
  
  // Render independently to avoid duplicate DOM IDs
  const homeFeed = document.getElementById('homeFeedArea');
  if(homeFeed) {
    homeFeed.insertAdjacentHTML('afterbegin', createPostHTML(newPostObj, 'home'));
    const newEl = homeFeed.firstElementChild;
    newEl.style.opacity = '0';
    newEl.style.transform = 'translateY(-10px)';
    setTimeout(() => {
      newEl.style.opacity = '1';
      newEl.style.transform = 'translateY(0)';
    }, 50);
  }
  
  const profileFeed = document.getElementById('userPostsArea');
  if(profileFeed) {
    const emptyMsg = document.getElementById('emptyProfileMsg');
    if(emptyMsg) emptyMsg.style.display = 'none';
    profileFeed.insertAdjacentHTML('afterbegin', createPostHTML(newPostObj, 'profile'));
  }
  
  showToast('Your post was published successfully!');
}

function createPostHTML(postObj, prefix) {
  const uniqueId = prefix + '_' + postObj.id;
  return `
    <div class="premium-card post friend-post user-created-post" id="${uniqueId}" style="transition: 0.3s;">
      <div class="card-header-custom justify-content-between">
        <div class="d-flex align-items-center gap-3">
          <div class="avatar-wrapper">
            <img src="assets/avatar_ali.png" alt="Ali" class="avatar avatar-sm">
          </div>
          <div class="user-info">
            <h6 class="mb-0">Ali Ahmed</h6>
            <small class="text-muted">Just now</small>
          </div>
        </div>
        <div class="dropdown">
          <button class="btn btn-light btn-sm rounded-circle" data-bs-toggle="dropdown" aria-label="Post Options"><i class="bi bi-three-dots"></i></button>
          <ul class="dropdown-menu dropdown-menu-end shadow-sm border-0">
            <li><a class="dropdown-item text-danger" href="#" onclick="requestHidePost(this)"><i class="bi bi-trash me-2"></i> Delete Post</a></li>
          </ul>
        </div>
      </div>
      <div class="post-content">
        <p class="mb-0">${postObj.text}</p>
      </div>
      <div class="post-actions">
        <button class="btn-action like-btn" data-post-id="${postObj.id}"><i class="bi bi-heart"></i> Like</button>
        <button class="btn-action comment-btn"><i class="bi bi-chat"></i> Comment</button>
      </div>
      <div class="comment-section p-3 bg-light" style="display: none;">
        <div class="d-flex gap-2">
          <img src="assets/avatar_ali.png" class="avatar avatar-sm">
          <div class="input-group">
            <input type="text" class="form-control rounded-pill comment-input" placeholder="Write a comment...">
            <button class="btn btn-primary rounded-pill ms-2 submit-comment"><i class="bi bi-send-fill"></i></button>
          </div>
        </div>
        <div class="comments-list mt-3"></div>
      </div>
    </div>
  `;
}

// === Messages Logic ===
function openChat(name, avatar) {
  showView('messages');
  document.getElementById('chatList').classList.add('d-none');
  document.getElementById('activeChat').classList.remove('d-none');
  document.getElementById('chatName').innerText = name;
  document.getElementById('chatAvatar').src = avatar;
}

function closeChat() {
  document.getElementById('activeChat').classList.add('d-none');
  document.getElementById('chatList').classList.remove('d-none');
}

function sendMessage() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if(!text) return;
  
  const chatArea = document.getElementById('chatHistory');
  const bubble = `<div class="chat-bubble sent" style="opacity:0; transform:translateY(10px); transition:0.2s;">${text}</div>`;
  chatArea.insertAdjacentHTML('beforeend', bubble);
  input.value = '';
  
  // Animation
  setTimeout(() => {
    chatArea.lastElementChild.style.opacity = '1';
    chatArea.lastElementChild.style.transform = 'translateY(0)';
    chatArea.scrollTop = chatArea.scrollHeight;
  }, 50);
}

const chatInput = document.getElementById('chatInput');
if(chatInput) {
  chatInput.addEventListener('keypress', function(e) {
    if(e.key === 'Enter') sendMessage();
  });
}

// === Notifications Logic ===
function markAllRead() {
  document.querySelectorAll('.unread-notif').forEach(item => {
    item.classList.remove('bg-light', 'unread-notif');
  });
  const badge = document.querySelector('.notification-badge');
  if(badge) badge.style.display = 'none';
  showToast('All notifications marked as read.');
}

// === Search Simulation ===
const searchBox = document.querySelector('.search-box');
if(searchBox) {
  searchBox.addEventListener('keypress', function(e) {
    if(e.key === 'Enter') {
      if(!this.value.trim()) return;
      showToast('Searching for: ' + this.value);
      this.value = '';
      this.blur();
    }
  });
}

// === Share Logic ===
function confirmShare() {
  const modalEl = document.getElementById('shareModal');
  const modal = bootstrap.Modal.getInstance(modalEl);
  if(modal) modal.hide();
  
  setTimeout(() => {
    showToast('Shared successfully!');
  }, 400);
}