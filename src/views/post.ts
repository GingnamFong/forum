import "../hicConfig";
import { api } from "@hboictcloud/api";
import { Nav } from "../models/Nav";
import { User } from "../models/User";
import { ReplyController } from "../controllers/ReplyController";
import { Post } from "../models/Post";
import hljs from "highlight.js";
import "highlight.js/styles/atom-one-dark.css";

new Nav("nav");

async function fetchPost(): Promise<void> {
    const postContainer: HTMLDivElement = document.getElementById("postContainer") as HTMLDivElement;

    // Get the postId from the URL
    const urlParams: URLSearchParams = new URLSearchParams(window.location.search);
    const postId: string | null = urlParams.get("id");

    if (!postId) {
        postContainer.innerHTML = "<p>Post ID is missing in the URL.</p>";
        return;
    }

    try {
        // Fetch the post details from the database
        const result: Post[] = await api.queryDatabase(`SELECT * FROM post WHERE post_id = ${postId}`) as Post[];
        if (!Array.isArray(result) || result.length === 0) {
            postContainer.innerHTML = "<p>Post not found.</p>";
            return;
        }

        const post: Post = await Post.getPostById(Number(postId)) as Post;
        document.title = post.title;

        // Display the post details
        postContainer.innerHTML = `
            <div class="question-header">
                <small class="question-date">Gepubliceerd: ${new Date(post.date).toLocaleString()}</small>
                <h1 class="question-title">${post.title}</h1>
                <p class="question-description">
                    ${post.description}
                </p>
                ${
                post.code
                    ? `<span class="code-block">
                            <pre><code>${post.code}</code></pre>
                        </span> `
                    : ""
                }
                <div class="question-author">
                    <div class="post-author">
                        <img src="${await User.getPhotoById(post.userId)}" alt="">
                        <div class="author-information">
                            <h4 class="author-name">${await User.getUsernameById(post.userId)}</h4>
                        </div>
                    </div>
                    <button class="new-question primary">Reply</button>
                </div>
            </div> `;

        postContainer.querySelectorAll("pre code").forEach(block => {
            hljs.highlightElement(block as HTMLElement);
        });

        // Render replies for this post
        await ReplyController.renderReplies(Number(postId), "replyContainer");

        // reply form for user input
        const replyForm: HTMLFormElement = document.getElementById("popupReplyForm") as HTMLFormElement;
        replyForm.onsubmit = async event => {
            event.preventDefault();
            const replyDescription: string = (document.getElementById("popupReplyDescription") as HTMLInputElement).value.trim();
            const replyCode: string = (document.getElementById("popupReplyCode") as HTMLInputElement).value.trim();

            if (!replyDescription) {
                alert("Reply description are required.");
                return;
            }

            // Confirm popup
            const isSure: boolean = confirm("Are you sure you want to submit this reply?");
            if (!isSure) return;

            try {
                await ReplyController.handleReplySubmission(Number(postId), replyDescription, replyCode, "replyContainer");
                (document.getElementById("popupReplyDescription") as HTMLInputElement).value = "";
                (document.getElementById("popupReplyCode") as HTMLInputElement).value = "";
                document.getElementById("popup")?.classList.remove("active"); // Close the popup
            }
            catch (error) {
                console.error("Error submitting reply:", error);
                alert("Failed to submit reply. Please try again.");
            }
        };
    }
    catch (error) {
        console.error("Error fetching post:", error);
        postContainer.innerHTML = "<p>Failed to load post. Please try again later.</p>";
    }

    // Show the popup when the 'Reply' button is clicked
    document.querySelector(".new-question")?.addEventListener("click", () => {
        document.getElementById("popup")?.classList.toggle("active");
    });

    document.getElementById("popup-close")?.addEventListener("click", () => {
        document.getElementById("popup")?.classList.toggle("active");
    });
}

document.addEventListener("DOMContentLoaded", fetchPost);
