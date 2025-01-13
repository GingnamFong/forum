import "../hicConfig";
import { api } from "@hboictcloud/api";
import { Post } from "../models/Post";
import { Nav } from "../models/Nav";
import { User } from "../models/User";
import { ReplyController } from "../controllers/ReplyController";
import { errorHandler } from "../handler/errorHandler";

const currentPage: number = 1;
const postsPerPage: number = 5;

try {
    new Nav("nav");

    const sessionData: string | null = localStorage.getItem("sessionKey");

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

        const titleHolder: HTMLInputElement = document.getElementById("titleHolder") as HTMLInputElement;
        const descriptionHolder: HTMLInputElement = document.getElementById("textHolder") as HTMLInputElement;
        const codeHolder: HTMLInputElement = document.getElementById("codeHolder") as HTMLInputElement;
        const submitQuestion: HTMLButtonElement = document.querySelector(".submitQuestion")!;

        submitQuestion.addEventListener("click", async () => {
            if (titleHolder.value === "" && descriptionHolder.value === "") {
                errorHandler(document.querySelector(".title-error")!, "* Een titel is verplicht!");
                errorHandler(document.querySelector(".description-error")!, "* Een beschrijving is verplicht!");
                return;
            }

            if (titleHolder.value === "") {
                errorHandler(document.querySelector(".title-error")!, "* Een titel is verplicht!");
                return;
            }

            if (descriptionHolder.value === "") {
                errorHandler(document.querySelector(".description-error")!, "* Een beschrijving is verplicht!");
                return;
            }

            const success: boolean = await Post.savePost(titleHolder.value, descriptionHolder.value, codeHolder.value, parsedData.userData.id);

            if (success) {
                console.log("Post succesvol opgeslagen.");
                console.log(await Post.getAllPosts());

                titleHolder.value = "";
                descriptionHolder.value = "";
                codeHolder.value = "";

                submitQuestion.disabled = true;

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
        user_id: number;
        username: string;
        code: string;
    }

    async function fetchAndRenderPosts(page: number): Promise<void> {
        const postContainer: HTMLDivElement = document.getElementById("postContainer") as HTMLDivElement;

        try {
            // OFFSET for pagination
            const offset: number = (page - 1) * postsPerPage;

            // Join the post table with the user table to get the username
            const posts: Post[] =
                await api.queryDatabase(`
                    SELECT post.post_id, post.title, post.description, post.date, post.code, user.username, user.user_id 
                    FROM post 
                    INNER JOIN user ON post.user_id = user.user_id 
                    ORDER BY post.date DESC 
                    LIMIT ${postsPerPage} OFFSET ${offset}
                `) as Post[];
            console.log(posts);
            // Clear any existing content in the container
            postContainer.innerHTML = "";

            // Check if there are posts to display
            if (posts.length === 0) {
                postContainer.innerHTML = "<p>Geen posts beschikbaar.</p>";
                return;
            }

            // Iterate through the posts and render each one
            posts.forEach(async post => {
                const replies: number = await ReplyController.getAmountOfReplies(post.post_id);
                const user: User | undefined = await User.getUserById(post.user_id);

                const postElement: HTMLDivElement = document.createElement("div");
                postElement.className = "post";
                // Add a link to open the post in another page
                postElement.innerHTML = `
                    <a href="post.html?id=${post.post_id}" class="post-link post-card">
                        <h2 class="post-title">${post.title}</h2>
                        <p class="post-description clamp-text">${post.description}</p>

                        <div class="post-details">
                            <div class="post-author">
                                ${user ? `<img src="${user.photo}" class="author-img">` : ""}
                                <small class="post-username">${post.username}</small>
                                <small class="post-date">${new Date(new Date(post.date).getTime() - 60 * 60 * 1000).toLocaleString()}</small>
                            </div>
                            <div class="post-credentials">
                                <small class="post-replies">  ${replies === 0 ? "0 reacties" : replies === 1 ? "1 reactie" : `${replies} reacties`}</small>
                            </div>
                        </div>                    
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
        const actionContainer: HTMLDivElement = document.getElementById("actionContainer") as HTMLDivElement;

        // Create pagination buttons
        actionContainer.innerHTML = "";

        const prevButton: HTMLButtonElement = document.createElement("button");
        prevButton.className = "previous-btn";
        prevButton.textContent = "Vorige";
        prevButton.disabled = page <= 1;
        prevButton.addEventListener("click", async () => {
            if (page > 1) {
                await fetchAndRenderPosts(page - 1);
            }
        });

        const nextButton: HTMLButtonElement = document.createElement("button");
        nextButton.textContent = "Volgende";
        nextButton.className = "next-btn";
        nextButton.addEventListener("click", async () => {
            await fetchAndRenderPosts(page + 1);
        });

        actionContainer.appendChild(prevButton);
        actionContainer.appendChild(nextButton);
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
