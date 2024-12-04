import { ReplyModel } from "../models/Reply";

export class ReplyController {
    /**
     * Renders all replies for a given post.
     * @param postId - The ID of the post to display replies for.
     * @param containerId - The ID of the HTML container for rendering replies.
     */
    public static async renderReplies(postId: string, containerId: string): Promise<void> {
        const replyContainer: HTMLDivElement = document.getElementById(containerId) as HTMLDivElement;

        try {
            const replies = await ReplyModel.fetchRepliesByPost(postId);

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
                    <small>By User: ${reply.user_id} on ${new Date(reply.date).toLocaleString()}</small>
                `;

                replyContainer.appendChild(replyElement);
            });
        } catch (error) {
            console.error("Error rendering replies:", error);
            replyContainer.innerHTML = "<p>Failed to load replies. Please try again later.</p>";
        }
    }

    /**
     * Handles submission of a reply for a given post.
     * @param postId - The ID of the post being replied to.
     * @param title - The title of the reply.
     * @param description - The description of the reply.
     * @param userId - The ID of the user submitting the reply.
     * @param containerId - The ID of the container to refresh replies after submission.
     */
    static async handleReplySubmission(postId: string, title: string, description: string, userId: string, containerId: string): Promise<void> {
        if (!title.trim() || !description.trim()) {
            alert("Both title and description are required.");
            return;
        }

        try {
            await ReplyModel.submitReply(postId, title, description, userId);
            alert("Reply submitted successfully.");

            // Re-render replies to show the newly added one
            await this.renderReplies(postId, containerId);
        } catch (error) {
            console.error("Error handling reply submission:", error);
            alert("Failed to submit reply. Please try again.");
        }
    }
}
