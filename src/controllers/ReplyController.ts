import { User } from "../models/User";
import { ReplyModel } from "../models/Reply";
import { url } from "@hboictcloud/api";
import { Post } from "../models/Post";
import hljs from "highlight.js";
import "highlight.js/styles/atom-one-dark.css";

interface SessionData {
    userData: {
        id: number;
    };
}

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

            // Structuur voor elke reply in een post
            const repliesHTML: string = await Promise.all(
                replies.map(async reply => {
                    const { description, code, date } = reply;
                    const user: User | undefined = await User.getUserById(reply.userId);
                    // Zet datum om naar correcte formaat
                    const formattedDate: string = new Date(new Date(date).getTime() - 60 * 60 * 1000).toLocaleString();

                    return `
                    <div class="reply">
                        <div class="reply-author">
                            ${user ? `<img src="${user.photo ? user.photo : "assets/img/default-profile.jpg"}" alt="">` : ""}
                            <div class="author-information">
                                ${user ? `<h4 class="reply-name">${user.username ? user.username : "Onbekende Gebruiker"} ${user.expertise ? `(${user.expertise}),` : ""} ${formattedDate}</h4>` : ""}
                            </div>
                        </div>
                        <p class="response">${description}</p>
                        ${
                            code
                                ? `<span class="code-block">
                                        <pre><code>${code}</code></pre>
                                </span>`
                                : ""
                        }
                        
                    </div>`;
                })
            ).then(reply => reply.join(""));
            replyContainer.innerHTML = repliesHTML;

            // Selecteer elke `pre code` en gebruikt highlight om kleur te geven aan de code snippet
            replyContainer.querySelectorAll("pre code").forEach(block => {
                hljs.highlightElement(block as HTMLElement);
            });
        }
        catch (error) {
            console.error("Error rendering replies:", error);
            replyContainer.innerHTML = "<p>Reacties laden mislukt. Probeer het later opnieuw.</p>";
        }
    }

    public static async handleReplySubmission(postId: number, description: string, code: string, containerId: string): Promise<void> {
        const sessionData: string | null = localStorage.getItem("sessionKey");
        if (!sessionData) {
            alert("Je moet ingelogd zijn om te reageren.");
            url.redirect("login.html");
            return;
        }

        try {
            const parsedSessionData: SessionData = JSON.parse(sessionData) as SessionData;
            const userId: number = parsedSessionData.userData.id;

            const isSaved: boolean = await ReplyModel.saveReply(postId, description, userId, code);
            if (isSaved) {
                await ReplyController.renderReplies(postId, containerId);
            }
            else {
                alert("Het is niet gelukt om de reactie te plaatsen.");
            }
        }
        catch (error) {
            console.error("Error submitting reply:", error);
            alert("Er is een fout opgetreden bij het indienen van je reactie.");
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
