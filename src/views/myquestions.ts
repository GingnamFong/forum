import "../hicConfig";
import { Post } from "../models/Post";
import { Nav } from "../models/Nav";

new Nav("nav");

async function fetchMyQuestions(): Promise<void> {
    const myQuestionsContainer: HTMLDivElement = document.getElementById("myQuestionsContainer") as HTMLDivElement;

    try {
        // Retrieve session data from sessionStorage
        const sessionDataString: string | null = sessionStorage.getItem("sessionKey");

        if (!sessionDataString) {
            myQuestionsContainer.innerHTML = "<p>You must be logged in to view your questions.</p>";
            return;
        }

        // Parse the session data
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
            myQuestionsContainer.innerHTML = "<p>You have not created any questions yet.</p>";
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

        myQuestionsContainer.innerHTML = questionsHTML;
    }
    catch (error) {
        console.error("Error fetching questions:", error);
        myQuestionsContainer.innerHTML = "<p>Failed to load your questions. Please try again later.</p>";
    }
}

document.addEventListener("DOMContentLoaded", fetchMyQuestions);
