import "../hicConfig";
import { Post } from "../models/Post";
// import { BannerController } from "../controllers[vw-later]/BannerController";

console.log("Welkom bij Code Exchange!");

// Verwijder vanaf hier

function app(): void {
    // const view: HTMLElement = document.querySelector("#banner-container") as HTMLElement;
    // const bannerController: BannerController = new BannerController(view);
    // bannerController.render();
}

app();

async function fetchAndRenderPosts(): Promise<void> {
    const postContainer: HTMLDivElement = document.createElement("div");
    postContainer.id = "postContainer";

    try {
        const response: Response = await fetch("/api/posts");
        if (!response.ok) throw new Error("Failed to fetch posts");

        const posts: Post[] = await response.json() as Post[];

        // Clear container before rendering
        postContainer.innerHTML = "";

        // Check if no posts are returned
        if (posts.length === 0) {
            const noPostsMessage: HTMLParagraphElement = document.createElement("p");
            noPostsMessage.textContent = "No posts available.";
            postContainer.appendChild(noPostsMessage);
            return;
        }

        // Render posts
        posts.forEach((post: Post) => {
            const postElement: HTMLDivElement = document.createElement("div");
            postElement.className = "post";

            postElement.innerHTML = `
                <h3>${post.title}</h3>
                <p>${post.description}</p>
                <small>Posted on: ${new Date(post.date).toLocaleString()}</small>
            `;

            postContainer.appendChild(postElement);
        });
    }
    catch (error) {
        console.error("Error fetching posts:", error);
        // Show error message on the page
        const errorMessage: HTMLParagraphElement = document.createElement("p");
        errorMessage.textContent = "Failed to load posts. Please try again later.";
        postContainer.appendChild(errorMessage);
    }
}

// Call fetchAndRenderPosts when the page loads
document.addEventListener("DOMContentLoaded", () => {
    fetchAndRenderPosts().catch((error: unknown) => console.error("Error in fetchAndRenderPosts:", error));
});
