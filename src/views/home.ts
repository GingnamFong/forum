import { url } from "@hboictcloud/api";

const sessionData: string | null = sessionStorage.getItem("sessionKey");

interface SessionData {
    userData: {
        username: string;
        first_name: string;
        last_name: string;
    };
}

if (sessionData) {
    const parsedData: SessionData = JSON.parse(sessionData) as SessionData;
    console.log(parsedData.userData);

    document.querySelector(".username")!.innerHTML = `${parsedData.userData.first_name} ${parsedData.userData.last_name}`;

    // const logOutElement: HTMLButtonElement = document.getElementById("logOut") as HTMLButtonElement;
    // logOutElement.addEventListener("click", () => {
    //     logOutElement.innerHTML = "Are you sure? <button class='sure'>Yes</button> | <button>No</button>";
    //     document.querySelector(".sure")?.addEventListener("click", () => {
    //         sessionStorage.removeItem("sessionKey");
    //         url.redirect("index.html");
    //     });
    // });
}
else {
    alert("Geen sessie gevonden. Log opnieuw in.");
}
// Fetch posts and render them on the home page
interface Post {
    title: string;
    description: string;
    date: string;
}

async function fetchAndRenderPosts(): Promise<void> {
    const postContainer: HTMLDivElement = document.createElement("div");
    postContainer.id = "postContainer";

    try {
        const response: Response = await fetch("../models/Post");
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
