import { api } from "@hboictcloud/api";

export interface Reply {
    reply_id: string;
    user_id: string;
    date: string;
    title: string;
    description: string;
    post_id: string;
}

export class ReplyModel {
    /**
     * Fetch all replies for a given post ID.
     * @param postId - The ID of the post to fetch replies for.
     * @returns {Promise<Reply[]>} - List of replies.
     */
    public static async fetchRepliesByPost(postId: string): Promise<Reply[]> {
        try {
            const result: Reply[] = await api.queryDatabase(`
                SELECT * FROM reply WHERE post_id = '${postId}' ORDER BY date DESC
            `);
            if (!Array.isArray(result)) {
                throw new Error("Failed to fetch replies.");
            }
            return result;
        }
        catch (error) {
            console.error("Error fetching replies:", error);
            throw new Error("Failed to fetch replies.");
        }
    }

    /**
     * Submit a new reply to a post.
     * @param postId - The ID of the post being replied to.
     * @param title - The title of the reply.
     * @param description - The description of the reply.
     * @param userId - The ID of the user submitting the reply.
     */
    static async submitReply(postId: string, title: string, description: string, userId: string): Promise<void> {
        try {
            await api.queryDatabase(`
                INSERT INTO reply (post_id, title, description, user_id, date)
                VALUES ('${postId}', '${title}', '${description}', '${userId}', NOW())
            `);
        }
        catch (error) {
            console.error("Error submitting reply:", error);
            throw new Error("Failed to submit reply.");
        }
    }
}
