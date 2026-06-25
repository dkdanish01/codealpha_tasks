const API_URL = 'http://localhost:5000/api';
// LocalStorage se token aur username nikalo
const token = localStorage.getItem('token');
const username = localStorage.getItem('username');

// Security Check: Agar user ke paas token nahi hai, toh wapas login page par bhej do
if (!token) {
    window.location.href = 'index.html';
}

// Navbar mein user ka naam dikhana
document.getElementById('user-display').innerText = `Hello, ${username}`;

// 1. SAARE POSTS FETCH KARNA AUR DIKHANA
async function loadPosts() {
    try {
        const response = await fetch(`${API_URL}/posts`);
        const posts = await response.json();

        const feedContainer = document.getElementById('feed-container');
        feedContainer.innerHTML = ''; // Purana data clear karo

        // Har ek post ke liye HTML box banao
        posts.forEach(post => {
            const postElement = document.createElement('div');
            postElement.className = 'post-card';
            postElement.innerHTML = `
                <div class="post-author">User ID: ${post.userId}</div>
                <div class="post-content">${post.content}</div>
                <div class="post-actions">
                    <button class="action-btn" onclick="likePost('${post._id}')">❤️ Like (${post.likes.length})</button>
                </div>
            `;
            feedContainer.appendChild(postElement);
        });
    } catch (err) {
        console.error("Posts load karne mein error:", err);
    }
}

// 2. NAYA POST BANANA
async function createPost() {
    const content = document.getElementById('post-content').value;
    if (!content) return alert("Pehle kuch likhein!");

    try {
        const response = await fetch(`${API_URL}/posts`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'auth-token': token // Backend ko yeh token chahiye confirm karne ke liye ki aap login ho
            },
            body: JSON.stringify({ content })
        });

        if (response.ok) {
            document.getElementById('post-content').value = ''; // Textbox ko wapas khali karo
            loadPosts(); // Naya post dikhane ke liye feed ko refresh karo
        } else {
            alert("Post banane mein error aayi.");
        }
    } catch (err) {
        console.error(err);
    }
}

// 3. POST KO LIKE/UNLIKE KARNA
async function likePost(postId) {
    try {
        const response = await fetch(`${API_URL}/posts/${postId}/like`, {
            method: 'PUT',
            headers: { 'auth-token': token }
        });
        if (response.ok) {
            loadPosts(); // Likes ka number update karne ke liye feed refresh karo
        }
    } catch (err) {
        console.error(err);
    }
}

// 4. LOGOUT KARNA
function logout() {
    localStorage.removeItem('token'); // Token ko delete kar do
    localStorage.removeItem('username');
    window.location.href = 'index.html'; // Wapas login screen par bhej do
}

// Jaise hi page khule, saari posts load kar do
// Apni ID nikalna taaki hum khud ko follow karne ka button na dikhayein
const payload = JSON.parse(atob(token.split('.')[1]));
const myUserId = payload.id;

// 1. SAARE POSTS FETCH KARNA AUR DIKHANA (Follow Button ke sath)
async function loadPosts() {
    try {
        const response = await fetch(`${API_URL}/posts`);
        const posts = await response.json();
        
        const feedContainer = document.getElementById('feed-container');
        feedContainer.innerHTML = ''; 

        posts.forEach(post => {
            let commentsHTML = '';
            post.comments.forEach(comment => {
                commentsHTML += `
                    <div style="background: #f0f2f5; padding: 8px 12px; margin-top: 8px; border-radius: 10px; font-size: 14px;">
                        <strong>${comment.username}:</strong> ${comment.content}
                    </div>
                `;
            });

            // Follow Button ka Logic: Agar post meri nahi hai, toh Follow dikhao
            let followBtnHTML = '';
            if (post.userId !== myUserId) {
                followBtnHTML = `<button onclick="followUser('${post.userId}')" style="padding: 4px 10px; font-size: 12px; margin-left: 10px; border-radius: 4px; background: #28a745; color: white; border: none; cursor: pointer;">➕ Follow / Unfollow</button>`;
            }

            const postElement = document.createElement('div');
            postElement.className = 'post-card';
            postElement.innerHTML = `
                <div class="post-author" style="color: #1877f2; font-weight: bold; display: flex; align-items: center;">
                    Post ID: ${post._id.substring(0, 8)}... ${followBtnHTML}
                </div>
                <div class="post-content" style="margin-top: 10px;">${post.content}</div>
                <div class="post-actions">
                    <button class="action-btn" onclick="likePost('${post._id}')">❤️ Like (${post.likes.length})</button>
                </div>
                
                <div class="comments-section" style="margin-top: 15px; border-top: 1px solid #eee; padding-top: 10px;">
                    ${commentsHTML}
                    <div style="display: flex; margin-top: 12px;">
                        <input type="text" id="comment-input-${post._id}" placeholder="Apna comment likhein..." style="flex: 1; padding: 8px; border: 1px solid #ccc; border-radius: 20px; outline: none; padding-left: 15px;">
                        <button onclick="addComment('${post._id}')" style="margin-left: 10px; border-radius: 20px; padding: 8px 15px;">Send</button>
                    </div>
                </div>
            `;
            feedContainer.appendChild(postElement);
        });
    } catch (err) {
        console.error("Posts load karne mein error:", err);
    }
}
// 5. POST PAR COMMENT KARNA
async function addComment(postId) {
    // Specific post ke comment box se text nikalna
    const commentInput = document.getElementById(`comment-input-${postId}`);
    const content = commentInput.value;

    if (!content) return; // Agar box khali hai toh kuch mat karo

    try {
        const response = await fetch(`${API_URL}/posts/${postId}/comment`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'auth-token': token // Backend ko token dena zaroori hai
            },
            // Hum backend ko username aur comment ka text bhej rahe hain
            body: JSON.stringify({ username: username, content: content })
        });

        if (response.ok) {
            loadPosts(); // Naya comment turant dikhane ke liye feed refresh karo
        } else {
            alert("Comment fail ho gaya!");
        }
    } catch (err) {
        console.error(err);
    }
}

// 6. FOLLOW / UNFOLLOW KARNA
async function followUser(targetUserId) {
    try {
        const response = await fetch(`${API_URL}/users/${targetUserId}/follow`, {
            method: 'POST',
            headers: { 'auth-token': token } // User verification ke liye token
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Backend se aane wala message dikhayega (Followed ya Unfollowed)
            alert(data.message); 
        } else {
            alert("Error: " + data.message);
        }
    } catch (err) {
        console.error(err);
    }
}