const authContainer = document.getElementById('auth-container');
const appContainer = document.getElementById('app-container');
const loginTab = document.getElementById('login-tab');
const signupTab = document.getElementById('signup-tab');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const logoutBtn = document.getElementById('logout-btn');
const userAvatar = document.getElementById('user-avatar');
const usernameDisplay = document.getElementById('username-display');
const profileAvatar = document.getElementById('profile-avatar');
const profileName = document.getElementById('profile-name');
const profileHandle = document.getElementById('profile-handle');
const followingCount = document.getElementById('following-count');
const followersCount = document.getElementById('followers-count');
const postsCount = document.getElementById('posts-count');
const homePage = document.getElementById('home-page');
const searchPage = document.getElementById('search-page');
const notificationsPage = document.getElementById('notifications-page');
const messagesPage = document.getElementById('messages-page');
const profilePage = document.getElementById('profile-page');
const navLinks = document.querySelectorAll('.nav-link');
const postsContainer = document.getElementById('posts-container');
const suggestionsContainer = document.getElementById('suggestions-container');
const searchInput = document.getElementById('search-input');
const searchResultsContainer = document.getElementById('search-results-container');
const notificationsContainer = document.getElementById('notifications-container');
const postContentInput = document.getElementById('post-content');
const createPostBtn = document.getElementById('create-post');
const mediaUpload = document.getElementById('media-upload');
const uploadMediaBtn = document.getElementById('upload-media-btn');
const mediaPreview = document.getElementById('media-preview');
const mediaPreviewImg = document.getElementById('media-preview-img');
const removeMediaBtn = document.getElementById('remove-media');

let currentUser = null;
let selectedMedia = null;

loginTab.addEventListener('click', () => {
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    loginForm.style.display = 'block';
    signupForm.style.display = 'none';
});

signupTab.addEventListener('click', () => {
    signupTab.classList.add('active');
    loginTab.classList.remove('active');
    signupForm.style.display = 'block';
    loginForm.style.display = 'none';
});

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    const user = twittBackend.authenticateUser(username, password);
    
    if (user) {
        currentUser = user;
        updateUserProfile();
        authContainer.style.display = 'none';
        appContainer.style.display = 'block';
        showPage('home');
        
        loadPosts();
        loadSuggestions();
        loadNotifications();
    } else {
        alert('Invalid username or password');
    }
});

signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const username = document.getElementById('signup-username').value;
    const password = document.getElementById('signup-password').value;
    
    const userExists = twittBackend.checkUserExists(username);
    
    if (userExists) {
        alert('Username already exists. Please choose a different one.');
        return;
    }
    
    const newUser = twittBackend.createUser(name, email, username, password);
    currentUser = newUser;
    
    updateUserProfile();
    authContainer.style.display = 'none';
    appContainer.style.display = 'block';
    showPage('home');
    
    loadPosts();
    loadSuggestions();
    loadNotifications();
});

logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    currentUser = null;
    authContainer.style.display = 'flex';
    appContainer.style.display = 'none';
    
    loginForm.reset();
    signupForm.reset();
});

function showPage(page) {
    homePage.style.display = 'none';
    searchPage.style.display = 'none';
    notificationsPage.style.display = 'none';
    messagesPage.style.display = 'none';
    profilePage.style.display = 'none';
    
    if (page === 'home') {
        homePage.style.display = 'flex';
    } else if (page === 'search') {
        searchPage.style.display = 'block';
        loadSearchResults('');
    } else if (page === 'notifications') {
        notificationsPage.style.display = 'block';
        loadNotifications();
    } else if (page === 'messages') {
        messagesPage.style.display = 'block';
        loadConversations();
    } else if (page === 'profile') {
        profilePage.style.display = 'block';
    }
}

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const page = link.getAttribute('data-page');
        showPage(page);
    });
});

function updateUserProfile() {
    if (currentUser) {
        userAvatar.textContent = currentUser.avatar;
        usernameDisplay.textContent = currentUser.username;
        profileAvatar.textContent = currentUser.avatar;
        profileName.textContent = currentUser.name;
        profileHandle.textContent = `@${currentUser.username}`;
        
        followingCount.textContent = currentUser.following.length;
        followersCount.textContent = currentUser.followers.length;
        postsCount.textContent = currentUser.posts.length;
    }
}

function loadPosts() {
    postsContainer.innerHTML = '';
    
    const posts = twittBackend.getPostsForUser(currentUser.id);
    
    posts.forEach(post => {
        const user = twittBackend.getUserById(post.userId);
        if (user) {
            const isLiked = post.likedBy && post.likedBy.includes(currentUser.id);
            const postElement = document.createElement('div');
            postElement.className = 'post';
            
            let mediaHtml = '';
            if (post.media) {
                mediaHtml = `
                    <div class="post-media">
                        <img src="${post.media}" alt="Post media">
                    </div>
                `;
            }
            
            postElement.innerHTML = `
                <div class="post-header" data-user-id="${user.id}" style="cursor:pointer">
                    <div class="post-avatar">${user.avatar}</div>
                    <div>
                        <span class="post-user">${user.name}</span>
                        <span class="post-handle">@${user.username}</span>
                        <span class="post-time">· ${post.timestamp}</span>
                    </div>
                </div>
                <div class="post-content">
                    ${post.content}
                </div>
                ${mediaHtml}
                <div class="post-actions">
                    <div class="post-action comment-btn" data-post-id="${post.id}">
                        <i class="far fa-comment"></i>
                        <span>${post.comments}</span>
                    </div>
                    <div class="post-action share-btn" data-post-id="${post.id}">
                        <i class="fas fa-retweet"></i>
                        <span>${post.retweets}</span>
                    </div>
                    <div class="post-action like-btn ${isLiked ? 'liked' : ''}" data-post-id="${post.id}">
                        <i class="${isLiked ? 'fas' : 'far'} fa-heart"></i>
                        <span>${post.likes}</span>
                    </div>
                    <div class="post-action share-post-btn" data-post-id="${post.id}">
                        <i class="fas fa-share"></i>
                    </div>
                </div>
            `;
            postsContainer.appendChild(postElement);
        }
    });
    
    addPostActionListeners();
}
function addPostActionListeners() {
    document.querySelectorAll('.like-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const postId = parseInt(btn.getAttribute('data-post-id'));
            const post = twittBackend.getPostsForUser(currentUser.id).find(p => p.id === postId);
            
            if (post && post.likedBy && post.likedBy.includes(currentUser.id)) {
                twittBackend.unlikePost(postId, currentUser.id);
            } else {
                twittBackend.likePost(postId, currentUser.id);
            }
            
            loadPosts();
        });
    });
    document.querySelectorAll('.comment-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const postId = parseInt(btn.getAttribute('data-post-id'));
            const comment = prompt('Enter your comment:');
            
            if (comment && comment.trim()) {
                twittBackend.commentOnPost(postId, currentUser.id, comment.trim());
                loadPosts();
            }
        });
    });
    document.querySelectorAll('.share-post-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const postId = parseInt(btn.getAttribute('data-post-id'));
            twittBackend.sharePost(postId, currentUser.id);
            loadPosts();
            alert('Post shared successfully!');
        });
    });
    document.querySelectorAll('.post-header').forEach(header => {
        header.addEventListener('click', (e) => {
            const userId = parseInt(header.getAttribute('data-user-id'));
            if (userId) {
                viewProfile(userId);
            }
        });
    });
}

function loadSuggestions() {
    suggestionsContainer.innerHTML = '';
    
    const users = twittBackend.getAllUsers();
    users.forEach(user => {
        if (user.id !== currentUser.id) {
            const isFollowing = currentUser.following.includes(user.id);
            
            const suggestionElement = document.createElement('div');
            suggestionElement.className = 'suggestion-item';
            suggestionElement.innerHTML = `
                <div class="suggestion-avatar" data-user-id="${user.id}" style="cursor:pointer">${user.avatar}</div>
                <div class="suggestion-info">
                    <div class="suggestion-name" data-user-id="${user.id}" style="cursor:pointer">${user.name}</div>
                    <div class="suggestion-handle">@${user.username}</div>
                </div>
                <button class="follow-btn ${isFollowing ? 'following' : ''}" data-user-id="${user.id}">
                    ${isFollowing ? 'Following' : 'Follow'}
                </button>
            `;
            suggestionsContainer.appendChild(suggestionElement);
        }
    });
    
    document.querySelectorAll('.follow-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const userId = parseInt(e.target.getAttribute('data-user-id'));
            const user = twittBackend.getUserById(userId);
            
            if (user) {
                const isFollowing = currentUser.following.includes(userId);
                
                if (isFollowing) {
                    twittBackend.unfollowUser(currentUser.id, userId);
                    e.target.textContent = 'Follow';
                    e.target.classList.remove('following');
                } else {
                    twittBackend.followUser(currentUser.id, userId);
                    e.target.textContent = 'Following';
                    e.target.classList.add('following');
                    
                    twittBackend.addNotification(
                        userId,
                        "follow",
                        currentUser.id,
                        "started following you",
                        "Just now"
                    );
                }
                
                currentUser = twittBackend.getUserById(currentUser.id);
                
                updateUserProfile();
            }
        });
    });
    
    // Add profile click handlers
    document.querySelectorAll('.suggestion-avatar, .suggestion-name').forEach(elem => {
        elem.addEventListener('click', (e) => {
            const userId = parseInt(elem.getAttribute('data-user-id'));
            viewProfile(userId);
        });
    });
}

function loadNotifications() {
    notificationsContainer.innerHTML = '';
    
    const userNotifications = twittBackend.getNotificationsForUser(currentUser.id);
    
    if (userNotifications.length === 0) {
        notificationsContainer.innerHTML = '<p>No notifications yet.</p>';
        return;
    }
    
    userNotifications.forEach(notification => {
        const fromUser = twittBackend.getUserById(notification.fromUser);
        if (fromUser) {
            const notificationElement = document.createElement('div');
            notificationElement.className = 'notification';
            
            let icon = '';
            if (notification.type === 'like') {
                icon = 'fas fa-heart';
            } else if (notification.type === 'retweet') {
                icon = 'fas fa-retweet';
            } else if (notification.type === 'follow') {
                icon = 'fas fa-user-plus';
            } else if (notification.type === 'comment') {
                icon = 'fas fa-comment';
            }
            
            notificationElement.innerHTML = `
                <div class="notification-icon">
                    <i class="${icon}"></i>
                </div>
                <div class="notification-content">
                    <p><strong>${fromUser.name}</strong> ${notification.content}</p>
                    <p class="notification-time">${notification.timestamp}</p>
                </div>
            `;
            notificationsContainer.appendChild(notificationElement);
        }
    });
}

function loadSearchResults(query) {
    searchResultsContainer.innerHTML = '';
    
    const results = twittBackend.searchUsers(query);
    
    if (results.length === 0) {
        searchResultsContainer.innerHTML = '<p>No users found.</p>';
        return;
    }
    
    results.forEach(user => {
        if (user.id !== currentUser.id) {
            const isFollowing = currentUser.following.includes(user.id);
            
            const resultElement = document.createElement('div');
            resultElement.className = 'suggestion-item';
            resultElement.innerHTML = `
                <div class="suggestion-avatar" data-user-id="${user.id}" style="cursor:pointer">${user.avatar}</div>
                <div class="suggestion-info">
                    <div class="suggestion-name" data-user-id="${user.id}" style="cursor:pointer">${user.name}</div>
                    <div class="suggestion-handle">@${user.username}</div>
                </div>
                <button class="follow-btn ${isFollowing ? 'following' : ''}" data-user-id="${user.id}">
                    ${isFollowing ? 'Following' : 'Follow'}
                </button>
            `;
            searchResultsContainer.appendChild(resultElement);
        }
    });
    
    // Add click handlers for viewing profiles
    document.querySelectorAll('#search-results-container .suggestion-avatar, #search-results-container .suggestion-name').forEach(elem => {
        elem.addEventListener('click', (e) => {
            const userId = parseInt(elem.getAttribute('data-user-id'));
            viewProfile(userId);
        });
    });
    
    document.querySelectorAll('#search-results-container .follow-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const userId = parseInt(e.target.getAttribute('data-user-id'));
            const user = twittBackend.getUserById(userId);
            
            if (user) {
                const isFollowing = currentUser.following.includes(userId);
                
                if (isFollowing) {
                    twittBackend.unfollowUser(currentUser.id, userId);
                    e.target.textContent = 'Follow';
                    e.target.classList.remove('following');
                } else {
                    twittBackend.followUser(currentUser.id, userId);
                    e.target.textContent = 'Following';
                    e.target.classList.add('following');
                    
                    twittBackend.addNotification(
                        userId,
                        "follow",
                        currentUser.id,
                        "started following you",
                        "Just now"
                    );
                }

                currentUser = twittBackend.getUserById(currentUser.id);
                
                updateUserProfile();
            }
        });
    });
}

let viewingProfileUserId = null;

function viewProfile(userId) {
    const user = twittBackend.getUserById(userId);
    if (!user) return;
    
    viewingProfileUserId = userId;
    
    const profileAvatarLarge = document.getElementById('profile-avatar-large');
    const profileNameLarge = document.getElementById('profile-name-large');
    const profileHandleLarge = document.getElementById('profile-handle-large');
    const profileFollowing = document.getElementById('profile-following');
    const profileFollowers = document.getElementById('profile-followers');
    const profilePosts = document.getElementById('profile-posts');
    const profilePostsContainer = document.getElementById('profile-posts-container');
    
    if (profileAvatarLarge) profileAvatarLarge.textContent = user.avatar;
    if (profileNameLarge) profileNameLarge.textContent = user.name;
    if (profileHandleLarge) profileHandleLarge.textContent = `@${user.username}`;
    if (profileFollowing) profileFollowing.textContent = user.following.length;
    if (profileFollowers) profileFollowers.textContent = user.followers.length;
    if (profilePosts) profilePosts.textContent = user.posts.length;
    
    if (profilePostsContainer) {
        profilePostsContainer.innerHTML = '';
        const userPosts = twittBackend.getUserPosts(userId);
        
        if (userPosts.length === 0) {
            profilePostsContainer.innerHTML = '<p>No posts yet.</p>';
        } else {
            userPosts.forEach(post => {
                const postElement = document.createElement('div');
                postElement.className = 'post';
                
                let mediaHtml = '';
                if (post.media) {
                    mediaHtml = `
                        <div class="post-media">
                            <img src="${post.media}" alt="Post media">
                        </div>
                    `;
                }
                
                postElement.innerHTML = `
                    <div class="post-content">
                        ${post.content}
                    </div>
                    ${mediaHtml}
                    <div class="post-actions">
                        <div class="post-action">
                            <i class="far fa-comment"></i>
                            <span>${post.comments}</span>
                        </div>
                        <div class="post-action">
                            <i class="fas fa-retweet"></i>
                            <span>${post.retweets}</span>
                        </div>
                        <div class="post-action">
                            <i class="far fa-heart"></i>
                            <span>${post.likes}</span>
                        </div>
                        <div class="post-action">
                            <i class="fas fa-share"></i>
                        </div>
                    </div>
                `;
                profilePostsContainer.appendChild(postElement);
            });
        }
    }
    
    showPage('profile');
}

const backToHomeBtn = document.getElementById('back-to-home');
if (backToHomeBtn) {
    backToHomeBtn.addEventListener('click', () => {
        showPage('home');
    });
}

const messageUserBtn = document.getElementById('message-user-btn');
if (messageUserBtn) {
    messageUserBtn.addEventListener('click', () => {
        if (viewingProfileUserId && viewingProfileUserId !== currentUser.id) {
            showPage('messages');
            loadConversation(viewingProfileUserId);
        }
    });
}

// Messages functionality
let selectedChatUser = null;

function loadConversations() {
    const conversationsContainer = document.getElementById('conversations-container');
    if (!conversationsContainer) return;
    
    conversationsContainer.innerHTML = '';
    
    const conversations = twittBackend.getConversationsList(currentUser.id);
    
    if (conversations.length === 0) {
        conversationsContainer.innerHTML = '<p>No conversations yet. Start following users to message them!</p>';
        return;
    }
    
    conversations.forEach(conv => {
        if (conv.user) {
            const convElement = document.createElement('div');
            convElement.className = 'conversation-item';
            convElement.innerHTML = `
                <div class="suggestion-avatar">${conv.user.avatar}</div>
                <div class="suggestion-info">
                    <div class="suggestion-name">${conv.user.name}</div>
                    <div class="suggestion-handle">@${conv.user.username}</div>
                </div>
            `;
            convElement.addEventListener('click', () => {
                loadConversation(conv.user.id);
            });
            conversationsContainer.appendChild(convElement);
        }
    });
}

function loadConversation(userId) {
    selectedChatUser = userId;
    const user = twittBackend.getUserById(userId);
    
    const chatUserName = document.getElementById('chat-user-name');
    const chatMessages = document.getElementById('chat-messages');
    
    if (chatUserName) chatUserName.textContent = user ? user.name : 'Unknown User';
    
    if (chatMessages) {
        chatMessages.innerHTML = '';
        const messages = twittBackend.getConversation(currentUser.id, userId);
        
        messages.forEach(msg => {
            const isSent = msg.fromUserId === currentUser.id;
            const msgElement = document.createElement('div');
            msgElement.className = `message ${isSent ? 'sent' : 'received'}`;
            msgElement.innerHTML = `
                <p>${msg.content}</p>
                <span class="message-time">${msg.timestamp}</span>
            `;
            chatMessages.appendChild(msgElement);
        });
        
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

const sendMessageBtn = document.getElementById('send-message-btn');
const messageInput = document.getElementById('message-input');

if (sendMessageBtn && messageInput) {
    sendMessageBtn.addEventListener('click', () => {
        const content = messageInput.value.trim();
        
        if (content && selectedChatUser) {
            twittBackend.sendMessage(currentUser.id, selectedChatUser, content);
            messageInput.value = '';
            loadConversation(selectedChatUser);
        }
    });
    
    messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessageBtn.click();
        }
    });
}

searchInput.addEventListener('input', (e) => {
    loadSearchResults(e.target.value);
});

uploadMediaBtn.addEventListener('click', () => {
    mediaUpload.click();
});

mediaUpload.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
        const reader = new FileReader();
        
        reader.onload = function(event) {
            selectedMedia = event.target.result;
            mediaPreviewImg.src = selectedMedia;
            mediaPreview.style.display = 'block';
            createPostBtn.disabled = false;
        }
        
        reader.readAsDataURL(e.target.files[0]);
    }
});

removeMediaBtn.addEventListener('click', () => {
    selectedMedia = null;
    mediaPreview.style.display = 'none';
    mediaUpload.value = '';
    createPostBtn.disabled = postContentInput.value.trim() === '';
});

postContentInput.addEventListener('input', () => {
    createPostBtn.disabled = postContentInput.value.trim() === '' && !selectedMedia;
});

createPostBtn.addEventListener('click', () => {
    const content = postContentInput.value.trim();
    
    if (content || selectedMedia) {
        const newPost = twittBackend.createPost(
            currentUser.id,
            content,
            selectedMedia
        );
        
        postContentInput.value = '';
        selectedMedia = null;
        mediaPreview.style.display = 'none';
        mediaUpload.value = '';
        createPostBtn.disabled = true;
        
        loadPosts();
        updateUserProfile();
        
        twittBackend.addNotification(
            currentUser.id,
            "post",
            currentUser.id,
            "created a new post",
            "Just now"
        );
    }
});
