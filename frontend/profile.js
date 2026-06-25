const API_URL = 'http://localhost:5000/api';
const token = localStorage.getItem('token');
const username = localStorage.getItem('username');

// Security Check
if (!token) window.location.href = 'index.html';

// Profile par naam set karna
document.getElementById('profile-username').innerText = username;

// Token ko kholkar user ki ID nikalna (Taaki hum apni posts pehchan sakein)
const payload = JSON.parse(atob(token.split('.')[1]));
const myUserId = payload.id;

// 1. APNI POSTS FETCH KARNA AUR DIKHANA
async function loadMyPosts() {
    try {
        const response = await fetch(`${API_URL}/posts`);
        const allPosts = await response.json();
        
        // Filter lagana: Sirf wahi posts jinme meri ID ho
        const myPosts = allPosts.filter(post => post.userId === myUserId);
        
        const profileFeed = document.getElementById('profile-feed');
        profileFeed.innerHTML = ''; 

        if (myPosts.length === 0) {
            profileFeed.innerHTML = '<p style="text-align:center; color:#777;">Aapne abhi tak koi post nahi kiya hai.</p>';
            return;
        }

        // Har ek post ko screen par dikhana
        myPosts.forEach(post => {
            const postElement = document.createElement('div');
            postElement.className = 'post-card';
            postElement.innerHTML = `
                <div style="font-size: 16px; margin-bottom: 10px; color: #050505;">${post.content}</div>
                <div class="stats">
                    ❤️ ${post.likes.length} Likes &nbsp;&nbsp;|&nbsp;&nbsp; 💬 ${post.comments.length} Comments
                </div>
            `;
            profileFeed.appendChild(postElement);
        });
    } catch (err) {
        console.error("Posts load karne mein error:", err);
    }
}

// 2. LOGOUT KARNA
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    window.location.href = 'index.html';
}

// Page load hote hi function chala do
loadMyPosts();