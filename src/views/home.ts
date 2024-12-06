import "../hicConfig";
import { api } from "@hboictcloud/api";
import { Post } from "../models/Post";
import { Nav } from "../models/Nav";
import { ReplyController } from "../controllers/ReplyController";

const currentPage: number = 1;
const postsPerPage: number = 10;

try {
    new Nav("nav");

    const sessionData: string | null = sessionStorage.getItem("sessionKey");

    interface SessionData {
        userData: {
            id: number;
            username: string;
            first_name: string;
            last_name: string;
        };
    }

    if (sessionData) {
        const parsedData: SessionData = JSON.parse(sessionData) as SessionData;
        // console.log(parsedData.userData);

        // document.querySelector(".username")!.innerHTML = `${parsedData.userData.first_name} ${parsedData.userData.last_name}`;

        // const allPosts: HTMLDivElement | null = document.getElementById("posts");
        const titleHolder: HTMLInputElement = document.getElementById("titleHolder") as HTMLInputElement;
        const descriptionHolder: HTMLInputElement = document.getElementById("textHolder") as HTMLInputElement;
        const submitQuestion: HTMLButtonElement = document.querySelector(".submitQuestion")!;

        submitQuestion.addEventListener("click", async () => {
            const success: boolean = await Post.savePost(titleHolder.value, descriptionHolder.value, parsedData.userData.id);

            if (success) {
                console.log("Post succesvol opgeslagen.");
                console.log(await Post.getAllPosts());

                titleHolder.value = "";
                descriptionHolder.value = "";

                document.getElementById("popup")?.classList.toggle("active");

                // Automatically update the page with the uplaoded question
                await fetchAndRenderPosts(1);
            }
            else {
                console.error("Fout bij het opslaan van de post.");
            }
        });
    }
    else {
        alert("Geen sessie gevonden. Log opnieuw in.");
    }

    interface Post {
        post_id: number;
        title: string;
        description: string;
        date: string;
        user_id: string;
        username: string;
    }

    async function fetchAndRenderPosts(page: number): Promise<void> {
        const postContainer: HTMLDivElement = document.getElementById("postContainer") as HTMLDivElement;

        try {
            // OFFSET for pagination
            const offset: number = (page - 1) * postsPerPage;

            // Join the post table with the user table to get the username
            const posts: { post_id: number; title: string; description: string; date: string; username: string }[] =
                await api.queryDatabase(`
                    SELECT post.post_id, post.title, post.description, post.date, user.username 
                    FROM post 
                    INNER JOIN user ON post.user_id = user.user_id 
                    ORDER BY post.date DESC 
                    LIMIT ${postsPerPage} OFFSET ${offset}
                `);

            // Clear any existing content in the container
            postContainer.innerHTML = "";

            // Check if there are posts to display
            if (!posts || posts.length === 0) {
                postContainer.innerHTML = "<p>No posts available.</p>";
                return;
            }

            // Iterate through the posts and render each one
            posts.forEach(async post => {
                const postElement: HTMLDivElement = document.createElement("div");
                postElement.className = "post";

                // Add a link to open the post in another page
                postElement.innerHTML = `
                    <a href="post.html?id=${post.post_id}" class="post-link">
                        <h3>${post.title}</h3>
                        <p>${post.description}</p>
                        <p>Posted by: ${post.username}</p>
                        <small>Posted on: ${new Date(new Date(post.date).getTime() - 60 * 60 * 1000).toLocaleString()}</small><br>

                        <small>Replies: ${await ReplyController.getAmountOfReplies(post.post_id)}</small>
                    </a>
                `;

                // Append the post element to the container
                postContainer.appendChild(postElement);
            });

            // Update pagination controls
            updatePagination(page);
        }
        catch (error) {
            console.error("Error fetching posts:", error);
            postContainer.innerHTML = "<p>Failed to load posts. Please try again later.</p>";
        }
    }

    function updatePagination(page: number): void {
        const paginationContainer: HTMLDivElement = document.getElementById("paginationContainer") as HTMLDivElement;

        // Create pagination buttons
        paginationContainer.innerHTML = "";

        const prevButton: HTMLButtonElement = document.createElement("button");
        prevButton.textContent = "Previous";
        prevButton.disabled = page <= 1;
        prevButton.addEventListener("click", async () => {
            if (page > 1) {
                await fetchAndRenderPosts(page - 1);
            }
        });

        const nextButton: HTMLButtonElement = document.createElement("button");
        nextButton.textContent = "Next";
        nextButton.addEventListener("click", async () => {
            await fetchAndRenderPosts(page + 1);
        });

        paginationContainer.appendChild(prevButton);
        paginationContainer.appendChild(nextButton);
    }

    document.addEventListener("DOMContentLoaded", () => fetchAndRenderPosts(currentPage));

    document.querySelector(".new-question")?.addEventListener("click", () => {
        document.getElementById("popup")?.classList.toggle("active");
    });

    document.getElementById("popup-close")?.addEventListener("click", () => {
        document.getElementById("popup")?.classList.toggle("active");
    });
}
catch (error) {
    console.error("Error configuring API:", error);
    alert("Failed to configure API. Please try again later.");
}
