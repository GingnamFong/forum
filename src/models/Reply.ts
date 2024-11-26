import { api } from "@hboictcloud/api";

export interface Reply {
    reply_id: string;
    user_id: string;
    date: string;
    title: string;
    description: string;
    post_id: string;
}

/**
 * Fetch all replies for a given post ID.
 * @param postId - The ID of the post to fetch replies for.
 * @returns {Promise<Reply[]>} - List of replies.
 */
export async function fetchRepliesByPost(postId: string): Promise<Reply[]> {
    try {
        const result: Reply[] = await api.queryDatabase(`
            SELECT * FROM reply WHERE post_id = '${postId}' ORDER BY date DESC
        `);
        if (typeof result === "string") {
            throw new Error("Failed to fetch replies.");
        }
        const replies: Reply[] = result as Reply[];
        return replies;
    }
    catch (error) {
        console.error("Error fetching replies:", error);
        throw new Error("Failed to fetch replies.");
    }
}

/**
 * Submit a new reply to a post.
 * @param postId - The ID of the post being replied to.
 * @param replyText - The text of the reply.
 * @param userId - The ID of the user submitting the reply.
 */
export async function submitReply(postId: string, replyText: string, userId: string): Promise<void> {
    try {
        await api.queryDatabase(`
            INSERT INTO replies (post_id, reply, user_id, date)
            VALUES ('${postId}', '${replyText}', '${userId}', NOW())
        `);
    }
    catch (error) {
        console.error("Error submitting reply:", error);
        throw new Error("Failed to submit reply.");
    }
}
