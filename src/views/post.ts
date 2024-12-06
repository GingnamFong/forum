import { api } from "@hboictcloud/api";
import "../hicConfig";
import { Nav } from "../models/Nav";
import { User } from "../models/User";
import { ReplyController } from "../controllers/ReplyController";
import { User } from "../models/User";

interface Post {
    post_id: number;
    title: string;
    description: string;
    date: string;
    user_id: string;
    username: string;
}

new Nav("nav");

// Function to fetch the post by ID from the URL query string
async function fetchPost(): Promise<void> {
    const postContainer: HTMLDivElement = document.getElementById("postContainer") as HTMLDivElement;
    const replyContainerId: string = "replyContainer";

    // postId from the URL
    const urlParams: URLSearchParams = new URLSearchParams(window.location.search);
    const postId: string | null = urlParams.get("id");

    if (!postId) {
        postContainer.innerHTML = "<p>Post ID is missing in the URL.</p>";
        return;
    }

    try {
        // Fetch the post details from the database
        const result: Post[] = await api.queryDatabase(`SELECT * FROM post WHERE post_id = ${postId}`);
        if (!Array.isArray(result) || result.length === 0) {
            postContainer.innerHTML = "<p>Post not found.</p>";
            return;
        }

        const post: Post = result[0];

        // Display the post details
        postContainer.innerHTML = `
            <h2>${post.title}</h2>
            <p>${post.description}</p>
            <p>Posted by: ${await User.getUsernameById(Number(post.user_id))}</p>
            <small>Posted on: ${new Date(post.date).toLocaleString()}</small>
        `;

        // Render replies for this post
        await ReplyController.renderReplies(postId, replyContainerId);

        // reply form for user input
        const replyForm: HTMLFormElement = document.getElementById("replyForm") as HTMLFormElement;
        replyForm.onsubmit = async event => {
            event.preventDefault();

            const replyDescription: string = (document.getElementById("replyDescription") as HTMLInputElement).value.trim();
            const replyTitle: string = (document.getElementById("replyTitle") as HTMLInputElement).value.trim();

            if (!replyDescription || !replyTitle) {
                alert("Reply title and description are required.");
                return;
            }
            // Confirm popup
            const isSure: boolean = confirm("Are you sure you want to submit this reply?");
            if (!isSure) {
                return;
            }
            try {
                await ReplyController.handleReplySubmission(parseInt(postId), replyDescription, replyTitle, replyContainerId);
                (document.getElementById("replyDescription") as HTMLInputElement).value = "";
                (document.getElementById("replyTitle") as HTMLInputElement).value = "";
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
}

document.addEventListener("DOMContentLoaded", fetchPost);
