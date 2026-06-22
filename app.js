const API_URL = "http://localhost:5000/api/posts";

// 1. Fetch posts and display them dynamically
async function fetchPosts() {
    try {
        const response = await fetch(API_URL);
        const posts = await response.json();
        const container = document.getElementById("postsContainer");
        container.innerHTML = ""; 

        if (!posts || posts.length === 0) {
            container.innerHTML = `
                <div class="loading-state">
                    <p>No posts yet. Be the first one to create a draft stream!</p>
                </div>`;
            return;
        }

        posts.forEach(post => {
            const postCard = document.createElement("article");
            postCard.className = "blog-post-card";
            
            const commentsArray = post.comments || [];
            let commentsHtml = commentsArray.map(c => `<div class="comment-item">${escapeHTML(c)}</div>`).join('');

            postCard.innerHTML = `
                <h3>${escapeHTML(post.title)}</h3>
                <p>${escapeHTML(post.content).replace(/\n/g, '<br>')}</p>
                
                <div class="post-actions">
                    <button class="btn-edit" onclick="openEditModal('${post._id}', '${encodeURIComponent(post.title)}', '${encodeURIComponent(post.content)}')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z"></path></svg>
                        Edit
                    </button>
                    <button class="btn-delete" onclick="deletePost('${post._id}')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        Delete
                    </button>
                </div>

                <div class="comment-section">
                    <h4>Comments (${commentsArray.length})</h4>
                    <div id="comments-${post._id}">${commentsHtml}</div>
                    <div class="comment-input-wrapper">
                        <input type="text" id="input-${post._id}" placeholder="Add a valuable thought...">
                        <button class="btn-comment" onclick="addComment('${post._id}')">Comment</button>
                    </div>
                </div>
            `;
            container.appendChild(postCard);
        });
    } catch (error) {
        document.getElementById("postsContainer").innerHTML = "<div class='loading-state'>Error fetching database contents. Check configuration connectivity.</div>";
        console.error(error);
    }
}

// 2. Handle Submitting a New Post
document.getElementById("postForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("titleInput").value;
    const content = document.getElementById("contentInput").value;

    try {
        await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, content })
        });
        
        document.getElementById("postForm").reset();
        fetchPosts();
    } catch (error) {
        alert("Failed to create post data model mapping instance.");
        console.error(error);
    }
});

// 3. Handle Adding a Comment
async function addComment(postId) {
    const inputElement = document.getElementById(`input-${postId}`);
    const commentText = inputElement.value;

    if (!commentText.trim()) return;

    try {
        await fetch(`${API_URL}/${postId}/comments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ commentText })
        });

        inputElement.value = ""; 
        fetchPosts();            
    } catch (error) {
        alert("Failed to submit routing payload array update.");
        console.error(error);
    }
}

// 4. Delete a post tracking API targeting configuration ID rules
async function deletePost(postId) {
    if (!confirm("Are you sure you want to delete this blog post permanently?")) return;

    try {
        const response = await fetch(`${API_URL}/${postId}`, {
            method: "DELETE"
        });

        if (response.ok) {
            fetchPosts(); 
        } else {
            alert("Delete routine failed processing execution state on backend.");
        }
    } catch (error) {
        console.error(error);
    }
}

// 5. Modal System Actions Configuration Setup UI states
function openEditModal(id, titleEncoded, contentEncoded) {
    document.getElementById('editPostId').value = id;
    document.getElementById('editTitleInput').value = decodeURIComponent(titleEncoded);
    document.getElementById('editContentInput').value = decodeURIComponent(contentEncoded);

    document.getElementById('editModal').classList.add('active');
}

function closeEditModal() {
    document.getElementById('editModal').classList.remove('active');
    document.getElementById('editForm').reset();
}

document.getElementById('cancelEditBtn').addEventListener('click', closeEditModal);

// 6. Handle Saving Modifications
document.getElementById('editForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('editPostId').value;
    const title = document.getElementById('editTitleInput').value;
    const content = document.getElementById('editContentInput').value;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, content })
        });

        if (response.ok) {
            closeEditModal();
            fetchPosts(); 
        } else {
            alert("Put payload error synchronization sequence aborted.");
        }
    } catch (error) {
        console.error(error);
    }
});

// XSS Sanitizer Tooling
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

// Run app init immediately
fetchPosts();