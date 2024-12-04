import { ReplyModel } from "../models/Reply";

export class ReplyController {
    static async renderReplies(postId: string, containerId: string): Promise<void> {
        const replyContainer: HTMLDivElement = document.getElementById(containerId) as HTMLDivElement;

        try {
            const replies: ReplyModel[] = await ReplyModel.getRepliesByPostId(postId);

            replyContainer.innerHTML = ""; // Clear previous content
            if (replies.length === 0) {
                replyContainer.innerHTML = "<p>No replies yet. Be the first to reply!</p>";
                return;
            }

            replies.forEach(reply => {
                const replyElement = document.createElement("div");
                replyElement.className = "reply";

                replyElement.innerHTML = `
                    <h4>${reply.title}</h4>
                    <p>${reply.description}</p>
                    <small>By User: ${reply.user_id} on ${reply.date}</small>
                `;

                replyContainer.appendChild(replyElement);
            });
        }
        catch (error) {
            console.error("Error rendering replies:", error);
            replyContainer.innerHTML = "<p>Failed to load replies. Please try again later.</p>";
        }
    }

    public static async handleReplySubmission(postId: number, replyDescription: string, replyTitle: string, replyContainerId: string): Promise<void> {
        const sessionData: string | null = sessionStorage.getItem("sessionKey");
        if (!sessionData) {
            alert("You must be logged in to reply.");
            window.location.href = "/login.html";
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

            const isSaved: boolean = await ReplyModel.saveReply(postId, replyDescription, userId, replyTitle);
            if (isSaved) {
                await this.renderReplies(postId, replyContainerId);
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
}
