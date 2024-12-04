import { api } from "@hboictcloud/api";

export type ReplyData = {
    reply_id: number;
    post_id: number;
    description: string;
    user_id: number;
    title: string;
    date: string;
};

export class ReplyModel {
    private _replyId: number;
    private _postId: number;
    private _description: string;
    private _userId: number;
    private _title: string;
    private _date: string;
    public constructor(replyId: number, postId: number, description: string, userId: number, title: string, date: string) {
        this._replyId = replyId;
        this._postId = postId;
        this._description = description;
        this._userId = userId;
        this._title = title;
        this._date = date;
    }

    public static async getRepliesByPostId(postId: number): Promise<ReplyModel[]> {
        try {
            const result: ReplyData[] = await api.queryDatabase(
                "SELECT * FROM reply WHERE post_id = ? ORDER BY date DESC",
                postId
            ) as ReplyData[];

            return result.map(reply => new ReplyModel(
                reply.reply_id,
                reply.post_id,
                reply.description,
                reply.user_id,
                reply.title,
                reply.date
            ));
        }
        catch (error) {
            console.error("Error fetching replies:", error);
            return [];
        }
    }

    public static async saveReply(postId: number, description: string, userId: number, title: string): Promise<boolean> {
        try {
            const result: { affectedRows: number } = await api.queryDatabase(
                "INSERT INTO reply (post_id, description, user_id, title, date) VALUES (?, ?, ?, ?, NOW())",
                postId,
                description,
                userId,
                title
            ) as { affectedRows: number };

            return result.affectedRows > 0;
        }
        catch (error) {
            console.error("Error saving reply:", error);
            return false;
        }
    }

    // Getters
    public get replyId(): number { return this._replyId; }
    public get postId(): number { return this._postId; }
    public get description(): string { return this._description; }
    public get userId(): number { return this._userId; }
    public get title(): string { return this._title; }
    public get date(): string { return this._date; }
}
