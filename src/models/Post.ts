import { api } from "@hboictcloud/api";

type PostData = {
    id: number;
    title: string;
    description: string;
    user_id: number;
    created_at: string;
};

export class Post {
    private _id: number;
    private _title: string;
    private _description: string;
    private _userId: number;
    private _createdAt: Date;

    public constructor(title: string, description: string, userId: number, id: number, createdAt: Date) {
        this._id = id;
        this._title = title;
        this._description = description;
        this._userId = userId;
        this._createdAt = createdAt;
    }

    public static async savePost(title: string, description: string, user_id: number): Promise<boolean> {
        try {
            // Ipv { affectedRows: number }, PostData[]
            const result: { affectedRows: number } = await api.queryDatabase("INSERT INTO post (title, description, user_id) VALUES (?, ?, ?)",
                title,
                description,
                user_id
            ) as { affectedRows: number };
            return result.affectedRows > 0;
        }
        catch (error) {
            console.error(error);
            return false;
        }
    }

    public static async getAllPosts(): Promise<Post[]> {
        try {
            const result: PostData[] = await api.queryDatabase("SELECT * FROM post ORDER BY created_at DESC") as PostData[];

            return result.map(
                post =>
                    new Post(
                        post.title,
                        post.description,
                        post.user_id,
                        post.id,
                        new Date(post.created_at)
                    )
            );
        }
        catch (error) {
            console.error(error);
            return [];
        }
    }

    // Getters en setters
    public get id(): number | null {
        return this._id;
    }

    public get title(): string {
        return this._title;
    }

    public set title(value: string) {
        this._title = value;
    }

    public get description(): string {
        return this._description;
    }

    public set description(value: string) {
        this._description = value;
    }

    public get userId(): number {
        return this._userId;
    }

    public get createdAt(): Date {
        return this._createdAt;
    }
}
