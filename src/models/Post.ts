import { api } from "@hboictcloud/api";

type PostData = {
    post_id: number;
    title: string;
    description: string;
    user_id: number;
    date: string;
    code: string;
};

export class Post {
    private _postId: number;
    private _title: string;
    private _description: string;
    private _userId: number;
    private _date: string;
    private _code: string;

    public constructor(postId: number, userId: number, date: string, title: string, description: string, code: string) {
        this._postId = postId;
        this._userId = userId;
        this._date = date;
        this._title = title;
        this._description = description;
        this._code = code;
    }

    // Method to get a post by its ID
    public static async getPostById(postId: number): Promise<Post | null> {
        try {
            // Query the database for the post with the given post_id
            const result: PostData[] = await api.queryDatabase("SELECT * FROM post WHERE post_id = ?", postId) as PostData[];

            if (result.length > 0) {
                const { post_id, user_id, date, title, description, code } = result[0];
                console.log(result);
                return new Post(post_id, user_id, date, title, description, code);
            }

            // If no post found, return null
            return null;
        }
        catch (error: unknown) {
            if (error instanceof Error) {
                console.log(error.message);
            }
            else {
                console.log("An unknown error occurred.");
            }
            return null;
        }
    }

    public static async savePost(title: string, description: string, code: string, user_id: number): Promise<boolean> {
        try {
            const result: { affectedRows: number } = await api.queryDatabase("INSERT INTO post (title, description, code, user_id) VALUES (?, ?, ?, ?)",
                title,
                description,
                code,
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
            const result: PostData[] = await api.queryDatabase("SELECT * FROM post") as PostData[];

            // Map the results to Post objects
            return result.map(postData => new Post(postData.post_id, postData.user_id, postData.date, postData.title, postData.description, postData.code));
        }
        catch (error: unknown) {
            if (error instanceof Error) {
                console.log(error.message);
            }
            else {
                console.log("An unknown error occurred.");
            }
            return [];
        }
    }

    public static async getPostsByUserId(userId: number): Promise<Post[]> {
        try {
            // Query the database for posts with the given user_id
            const result: PostData[] = await api.queryDatabase("SELECT * FROM post WHERE user_id = ?", userId) as PostData[];

            // Map the results
            return result.map(postData => new Post(postData.post_id, postData.user_id, postData.date, postData.title, postData.description, postData.code));
        }
        catch (error: unknown) {
            if (error instanceof Error) {
                console.log(error.message);
            }
            else {
                console.log("An unknown error occurred.");
            }
            return [];
        }
    }

    public static async deleteById(postId: number): Promise<boolean> {
        try {
            // Query the database to delete the post with the given post_id
            const result: { affectedRows: number } = await api.queryDatabase(
                "DELETE FROM post WHERE post_id = ?",
                postId
            ) as { affectedRows: number };

            // Check if a row was deleted
            return result.affectedRows > 0;
        }
        catch (error: unknown) {
            if (error instanceof Error) {
                console.error(error.message);
            }
            else {
                console.error("An unknown error occurred.");
            }
            return false;
        }
    }

    public static async updatePost(postId: number, title: string, description: string, code: string): Promise<boolean> {
        try {
            // If the code is empty, omit it from the update query
            const updateQuery: string = "UPDATE post SET title = ?, description = ? " + (code ? ", code = ?" : "") + " WHERE post_id = ?";
            const queryParams: (string | number)[] = code ? [title, description, code, postId] : [title, description, postId];

            const result: { affectedRows: number } = await api.queryDatabase(updateQuery, ...queryParams) as { affectedRows: number };

            return result.affectedRows > 0;
        }
        catch (error: unknown) {
            if (error instanceof Error) {
                console.error(error.message);
            }
            return false;
        }
    }

    // Getters
    public get postId(): number { return this._postId; }
    public get userId(): number { return this._userId; }
    public set userId(id: number) { this._userId = id; }
    public get date(): string { return this._date; }
    public get title(): string { return this._title; }

    public set title(value: string) {
        this._title = value;
    }

    public get description(): string {
        return this._description;
    }

    public set description(value: string) {
        this._description = value;
    }

    public get code(): string {
        return this._code;
    }

    public set code(value: string) {
        this._code = value;
    }
}
