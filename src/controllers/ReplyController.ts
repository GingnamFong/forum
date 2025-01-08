import { User } from "../models/User";
import { ReplyModel } from "../models/Reply";
import { url } from "@hboictcloud/api";
import { Post } from "../models/Post";
import hljs from "highlight.js";
import "highlight.js/styles/atom-one-dark.css";

/* eslint-disable @typescript-eslint/no-extraneous-class */
export class ReplyController {
    public constructor() {
        console.log("reply controller");
    }

    public static async renderReplies(postId: number, containerId: string): Promise<void> {
        const replyContainer: HTMLDivElement = document.getElementById(containerId) as HTMLDivElement;

        try {
            const replies: ReplyModel[] = await ReplyModel.getRepliesByPostId(Number(postId));
            console.log(replies);

            replyContainer.innerHTML = "";
            if (replies.length === 0) {
                replyContainer.innerHTML = "<p>Nog geen reacties!</p>";
                return;
            }

            const repliesHTML: string = await Promise.all(
                replies.map(async reply => {
                    const { description, code } = reply;
                    const userPhoto: string | undefined = await User.getPhotoById(Number(reply.userId));
                    const username: string | undefined = await User.getUsernameById(Number(reply.userId));
                    const formattedDate: string = new Date(new Date(reply.date).getTime() - 60 * 60 * 1000).toLocaleString();

                    return `
                    <div class="reply">
                        <p class="response">${description}</p>
                        ${
                            reply.code
                                ? `<span class="code-block">
                                        <pre><code>${code}</code></pre>
                                </span>`
                                : ""
                        }
                        <div class="reply-author">
                            <img src="${userPhoto}" alt="">
                            <div class="author-information">
                                <h4 class="reply-name">${username ? username : "deleted user"}, ${formattedDate}</h4>
                            </div>
                        </div>
                    </div>`;
                })
            ).then(reply => reply.join(""));
            replyContainer.innerHTML = repliesHTML;

            replyContainer.querySelectorAll("pre code").forEach(block => {
                hljs.highlightElement(block as HTMLElement);
            });
        }
        catch (error) {
            console.error("Error rendering replies:", error);
            replyContainer.innerHTML = "<p>Failed to load replies. Please try again later.</p>";
        }
    }

    public static async handleReplySubmission(postId: number, description: string, code: string, containerId: string): Promise<void> {
        const sessionData: string | null = sessionStorage.getItem("sessionKey");
        if (!sessionData) {
            alert("You must be logged in to reply.");
            url.redirect("login.html");
            return;
        }

        try {
            interface SessionData {
                userData: {
                    id: number;
                };
            }

            const parsedSessionData: SessionData = JSON.parse(sessionData) as SessionData;
            const userId: number = parsedSessionData.userData.id;

            const isSaved: boolean = await ReplyModel.saveReply(postId, description, userId, code);
            if (isSaved) {
                await ReplyController.renderReplies(postId, containerId);
            }
            else {
                alert("Failed to submit reply.");
            }
        }
        catch (error) {
            console.error("Error submitting reply:", error);
            alert("An error occurred while submitting your reply.");
        }
    }

    public static async getAmountOfReplies(postId: number): Promise<number> {
        try {
            const replies: ReplyModel[] = await ReplyModel.getRepliesByPostId(postId);
            return replies.length;
        }
        catch (error) {
            console.error("Error getting amount of replies:", error);
            return 0;
        }
    }

    public static async deletePost(postId: string): Promise<void> {
        try {
            const confirmed: boolean = confirm("Are you sure you want to delete this post?");
            if (!confirmed) return;
            const success: boolean = await Post.deleteById(Number(postId));
            if (success) {
                alert("Post deleted successfully!");
                window.location.reload();
            }
            else {
                alert("Failed to delete the post. Please try again.");
            }
        }
        catch (error) {
            console.error("Error deleting post:", error);
            alert("An error occurred while deleting the post.");
        }
    }
}
