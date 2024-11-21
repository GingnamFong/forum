import { api } from "@hboictcloud/api"; // Assuming the API is used to query the database

// Define the structure of the Post data, similar to how UserData is defined
export type PostData = {
    post_id: number;
    user_id: number;
    date: string;
    title: string;
    description: string;
};

export class Post {
    private _postId: number;
    private _userId: number;
    private _date: string;
    private _title: string;
    private _description: string;

    public constructor(postId: number, userId: number, date: string, title: string, description: string) {
        this._postId = postId;
        this._userId = userId;
        this._date = date;
        this._title = title;
        this._description = description;
    }

    // Method to get a post by its ID
    public static async getPostById(postId: number): Promise<Post | null> {
        try {
            // Query the database for the post with the given post_id
            const result: PostData[] = await api.queryDatabase("SELECT * FROM post WHERE post_id = ?", postId) as PostData[];

            if (result.length > 0) {
                const { post_id, user_id, date, title, description } = result[0];
                return new Post(post_id, user_id, date, title, description);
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

    // Method to get all posts from the database
    public static async getAllPosts(): Promise<Post[]> {
        try {
            // Query the database for all posts
            const result: PostData[] = await api.queryDatabase("SELECT * FROM post") as PostData[];

            // Map the results to Post objects
            return result.map(postData => new Post(postData.post_id, postData.user_id, postData.date, postData.title, postData.description));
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

    // Getter methods for the Post class
    public get postId(): number {
        return this._postId;
    }

    public get userId(): number {
        return this._userId;
    }

    public get date(): string {
        return this._date;
    }

    public get title(): string {
        return this._title;
    }

    public get description(): string {
        return this._description;
    }

    // Setter methods for the Post class
    public set postId(postId: number) {
        this._postId = postId;
    }

    public set userId(userId: number) {
        this._userId = userId;
    }

    public set date(date: string) {
        this._date = date;
    }

    public set title(title: string) {
        this._title = title;
    }

    public set description(description: string) {
        this._description = description;
    }
}
