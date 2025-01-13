import "../hicConfig";
import { Post } from "../models/Post";
import { Nav } from "../models/Nav";
import { User } from "../models/User";
import { ReplyController } from "../controllers/ReplyController";

new Nav("nav");

// Function to show the popup and fill it with data
function popupReplyForm(post: Post): void {
    const popup: HTMLElement | null = document.getElementById("popup");
    if (!popup) return;

    const popupTitle: HTMLInputElement = document.getElementById("popupEditTitle") as HTMLInputElement;
    const popupDescription: HTMLTextAreaElement = document.getElementById("popupEditDescription") as HTMLTextAreaElement;
    const popupCode: HTMLTextAreaElement = document.getElementById("popupEditCode") as HTMLTextAreaElement;

    popupTitle.value = post.title || "";
    popupDescription.value = post.description || "";
    popupCode.value = post.code || "";

    popup.classList.add("active");

    const saveButton: HTMLButtonElement | null = document.getElementById("saveChangesButton") as HTMLButtonElement;
    saveButton.addEventListener("click", async () => {
        const updatedTitle: string = popupTitle.value;
        const updatedDescription: string = popupDescription.value;
        const updatedCode: string = popupCode.value.trim(); // Get code, trim spaces

        // Call the update function from Post model
        const isUpdated: boolean = await Post.updatePost(post.postId, updatedTitle, updatedDescription, updatedCode);

        if (isUpdated) {
            alert("Post updated successfully!");
            window.location.reload();
        }
        else {
            console.error("Failed to update the post. Please try again.");
        }
    });
}

// Function to fetch questions
async function fetchMyQuestions(): Promise<void> {
    const postContainer: HTMLDivElement = document.getElementById("postContainer") as HTMLDivElement;

    try {
        // Retrieve session data from sessionStorage
        const sessionDataString: string | null = sessionStorage.getItem("sessionKey");

        if (!sessionDataString) {
            postContainer.innerHTML = "<p>U moet ingelogd zijn om uw vragen te bekijken.</p>";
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
                        <div class="button-container">
                            <button class="edit-button" data-post-id="${post.postId}">Edit</button>
                            <button class="delete-button" data-post-id="${post.postId}">Delete</button>
                        </div>
                    </div>
                `;
            })
        ).then(htmlArray => htmlArray.join(""));
        postContainer.innerHTML = questionsHTML;

        // Edit button event listener
        const editButtons: NodeListOf<HTMLButtonElement> = postContainer.querySelectorAll(".edit-button");
        editButtons.forEach(button => {
            button.addEventListener("click", async event => {
                const postId: string | null = (event.target as HTMLButtonElement).dataset.postId;
                if (postId) {
                    const post: Post | null = await Post.getPostById(Number(postId));
                    if (post) {
                        popupReplyForm(post);
                    }
                }
            });
        });

        // Delete button event listener
        const deleteButtons: NodeListOf<HTMLButtonElement> = postContainer.querySelectorAll(".delete-button");
        deleteButtons.forEach(button => {
            button.addEventListener("click", async event => {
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

// Toggle popup visibility
document.querySelector(".new-question")?.addEventListener("click", () => {
    document.getElementById("popup")?.classList.toggle("active");
});

document.getElementById("popup-close")?.addEventListener("click", () => {
    document.getElementById("popup")?.classList.toggle("active");
});

// Load user questions
document.addEventListener("DOMContentLoaded", fetchMyQuestions);
