import "../hicConfig";
import { Post } from "../models/Post";
import { Nav } from "../models/Nav";

new Nav("nav");

async function fetchMyQuestions(): Promise<void> {
    const postContainer: HTMLDivElement = document.getElementById("postContainer") as HTMLDivElement;

    try {
        // Retrieve session data from sessionStorage
        const sessionDataString: string | null = localStorage.getItem("sessionKey");

        if (!sessionDataString) {
            postContainer.innerHTML = "<p>U moet ingelogd zijn om uw vragen te bekijken.</p>";
            return;
        }

        interface SessionData {
            userData: {
                id: number;
            };
        }

        const sessionData: SessionData = JSON.parse(sessionDataString) as SessionData;
        const currentUserId: number = sessionData.userData.id;

        // Fetch posts created by the current user
        const posts: Post[] = await Post.getPostsByUserId(currentUserId);

        if (posts.length === 0) {
            postContainer.innerHTML = "<p>U heeft nog geen vragen aangemaakt.</p>";
            return;
        }

        // Render the list of questions
        const questionsHTML: string = posts
            .map(post => `
                <a href="post.html?id=${post.postId}" class="post-link">
                    <h3>${post.title}</h3>
                    <p>${post.description}</p>
                </a>
          
            `)
            .join("");

        postContainer.innerHTML = questionsHTML;
    }
    catch (error) {
        console.error("Error fetching questions:", error);
        postContainer.innerHTML = "<p>Het laden van uw vragen is mislukt. Probeer het later opnieuw.</p>";
    }
}

document.addEventListener("DOMContentLoaded", fetchMyQuestions);
