import "../hicConfig";
import { Post } from "../models/Post";
import { Nav } from "../models/Nav";
import { User } from "../models/User";
import { ReplyController } from "../controllers/ReplyController";

new Nav("nav");

async function fetchMyQuestions(): Promise<void> {
    const postContainer: HTMLDivElement = document.getElementById("postContainer") as HTMLDivElement;

    try {
        // Retrieve session data from sessionStorage
        const sessionDataString: string | null = sessionStorage.getItem("sessionKey");

        if (!sessionDataString) {
            postContainer.innerHTML = "<p>You must be logged in to view your questions.</p>";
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
        let posts: Post[] = await Post.getPostsByUserId(currentUserId);

        if (posts.length === 0) {
            postContainer.innerHTML = "<p>You have not created any questions yet.</p>";
            return;
        }

        // Sort posts by date (newest first)
        posts = posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        // Render the list of questions
        const questionsHTML: string = await Promise.all(
            posts.map(async post => {
                const replies: number = await ReplyController.getAmountOfReplies(post.postId);
                const userPhoto: string = (await User.getPhotoById(post.userId)) || "default-photo-url";
                const formattedDate: string = new Date(new Date(post.date).getTime() - 60 * 60 * 1000).toLocaleString();
                const repliesText: string = replies === 0 ? "0 replies" : replies === 1 ? "1 reply" : `${replies} replies`;

                return `
                    <a href="post.html?id=${post.postId}" class="post post-link">
                        <h3>${post.title}</h3>
                        <p>${post.description}</p>
                        <div class="post-details">
                            <div class="post-author">
                                <img src="${userPhoto}" class="author-img">
                                <small class="post-username">${await User.getUsernameById(post.userId)}</small>
                                <small class="post-date">${formattedDate}</small>
                            </div>
                            <div class="post-credentials">
                                <small class="post-replies">${repliesText}</small>
                            </div>
                        </div>          
                    </a>
                `;
            })
        ).then(htmlArray => htmlArray.join(""));

        postContainer.innerHTML = questionsHTML;
    }
    catch (error) {
        console.error("Error fetching questions:", error);
        postContainer.innerHTML = "<p>Failed to load your questions. Please try again later.</p>";
    }
}

document.addEventListener("DOMContentLoaded", fetchMyQuestions);
