import "../hicConfig";
import { Post } from "../models/Post";
import { Nav } from "../models/Nav";
import { User } from "../models/User";
import { ReplyController } from "../controllers/ReplyController";

new Nav("nav");

async function fetchMyQuestions(): Promise<void> {
    const postContainer: HTMLDivElement = document.getElementById("postContainer") as HTMLDivElement;

    try {
        const sessionDataString: string | null = sessionStorage.getItem("sessionKey");

        if (!sessionDataString) {
            postContainer.innerHTML = "<p>You must be logged in to view your questions.</p>";
            return;
        }

        interface SessionData {
            userData: {
                id: number;
            };
        }

        const sessionData: SessionData = JSON.parse(sessionDataString) as SessionData;
        const currentUserId: number = sessionData.userData.id;

        let posts: Post[] = await Post.getPostsByUserId(currentUserId);

        if (posts.length === 0) {
            postContainer.innerHTML = "<p>You have not created any questions yet.</p>";
            return;
        }

        posts = posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        const questionsHTML: string = await Promise.all(
            posts.map(async post => {
                const replies: number = await ReplyController.getAmountOfReplies(post.postId);
                const userPhoto: string = (await User.getPhotoById(post.userId)) || "default-photo-url";
                const formattedDate: string = new Date(new Date(post.date).getTime() - 60 * 60 * 1000).toLocaleString();
                const repliesText: string = replies === 0 ? "0 replies" : replies === 1 ? "1 reply" : `${replies} replies`;

                return `
                    <div class="post">
                        <a href="post.html?id=${post.postId}" class="post-link">
                            <h3>${post.title}</h3>
                            <p>${post.description}</p>
                            <br>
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
                        <div class="delete-button-container">
                    <img src="assets/img/icons/trash.svg" alt="delete Button">
                        <button class="delete-button" data-post-id="${post.postId}">Delete</button>
                    </div>
                    </div>
                `;
            })
        ).then(htmlArray => htmlArray.join(""));

        postContainer.innerHTML = questionsHTML;

        const deleteButtons: NodeListOf<HTMLButtonElement> = postContainer.querySelectorAll(".delete-button");
        deleteButtons.forEach(button => {
            button.addEventListener("click", async (event) => {
                const postId: string | null = (event.target as HTMLButtonElement).dataset.postId;
                if (postId) {
                    await ReplyController.deletePost(Number(postId));
                }
            });
        });
    }
    catch (error) {
        console.error("Error fetching questions:", error);
        postContainer.innerHTML = "<p>Failed to load your questions. Please try again later.</p>";
    }
}

document.addEventListener("DOMContentLoaded", fetchMyQuestions);
