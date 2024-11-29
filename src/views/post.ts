import { api } from "@hboictcloud/api";
import "../hicConfig";

try {
    interface Post {
        post_id: number;
        title: string;
        description: string;
        date: string;
        user_id: string;
    }

    // Function to fetch the post by ID from the URL query string
    async function fetchPost(): Promise<void> {
        const postContainer: HTMLDivElement = document.getElementById("postContainer") as HTMLDivElement;

        // postId from the URL
        const urlParams: URLSearchParams = new URLSearchParams(window.location.search);
        const postId: string | null = urlParams.get("id");

        if (!postId) {
            postContainer.innerHTML = "<p>Post ID is missing in the URL.</p>";
            return;
        }

        try {
            // Fetch the post by ID from the database
            const result: Post[] = await api.queryDatabase(`SELECT * FROM post WHERE post_id = ${postId}`);
            if (typeof result === "string" || !Array.isArray(result)) {
                postContainer.innerHTML = "<p>Failed to load post. Please try again later.</p>";
                return;
            }
            const posts: Post[] = result;

            if (!posts || posts.length === 0) {
                postContainer.innerHTML = "<p>Post not found.</p>";
                return;
            }

            const post: Post = posts[0]; // We expect only one post based on the ID

            // Display the post details
            postContainer.innerHTML = `
                <h2>${post.title}</h2>
                <p>${post.description}</p>
                <p>Posted by: ${post.user_id}</p>
                <small>Posted on: ${new Date(post.date).toLocaleString()}</small>
            `;

            // Fetch and display replies for this post
            await fetchReplies(postId);
        }
        catch (error) {
            console.error("Error fetching post:", error);
            postContainer.innerHTML = "<p>Failed to load post. Please try again later.</p>";
        }
    }

    // Function to fetch and display replies for the given postId
    async function fetchReplies(postId: string): Promise<void> {
        const replyContainer: HTMLDivElement = document.getElementById("replyContainer") as HTMLDivElement;

        try {
            // Fetch replies from the database for the given post
            const replies: { user_id: string; date: string; message: string }[] = await api.queryDatabase(`SELECT * FROM replies WHERE post_id = ${postId} ORDER BY date ASC`);

            // Clear existing replies
            replyContainer.innerHTML = "";

            if (replies.length === 0) {
                replyContainer.innerHTML = "<p>No replies yet.</p>";
                return;
            }

            // Render each reply
            replies.forEach(reply => {
                const replyElement: HTMLDivElement = document.createElement("div");
                replyElement.className = "reply";
                replyElement.innerHTML = `
                    <p><strong>${reply.user_id}</strong> replied on ${new Date(reply.date).toLocaleString()}:</p>
                    <p>${reply.message}</p>
                `;
                replyContainer.appendChild(replyElement);
            });
        }
        catch (error) {
            console.error("Error fetching replies:", error);
            replyContainer.innerHTML = "<p>Failed to load replies. Please try again later.</p>";
        }
    }

    // Call fetchPost when the page is loaded
    document.addEventListener("DOMContentLoaded", fetchPost);
}
catch (error) {
    console.error("Error configuring API:", error);
    alert("Failed to configure API. Please try again later.");
}
