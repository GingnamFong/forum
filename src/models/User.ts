import { api } from "@hboictcloud/api";

export type UserData = {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    username: string;
};

export class User {
    private _id: number;
    private _email: string;
    private _password: string;
    private _username: string;

    public constructor(id: number, email: string, password: string, username: string) {
        this._id = id;
        this._email = email;
        this._password = password;
        this._username = username;
    };

    public async doesUserExistForEmail(email: string): Promise<boolean | undefined> {
        // Bekijk het database of de email al bestaat
        const result: UserData[] = await api.queryDatabase("SELECT * FROM user WHERE email = ?", email) as UserData[];
        return result.length > 0;
    };

    public async doesUserExistForUsername(username: string): Promise<boolean | undefined> {
        const result: UserData[] = await api.queryDatabase("SELECT * FROM user WHERE username = ?", username) as UserData[];
        return result.length > 0;
    };

    public async getUserById(id: number): Promise<User | undefined> {
        const result: UserData[] = await api.queryDatabase("SELECT * FROM user WHERE id = ?", id) as UserData[];

        if (result.length > 0) {
            const { user_id, email, password, username } = result[0];
            return new User(user_id, email, password, username);
        }
        return undefined;
    }

    public static async getUserByEmailAndPassword(email: string, password: string): Promise<User | null> {
        try {
            const result: UserData[] = await api.queryDatabase("SELECT * FROM user WHERE email = ? AND password = ?", email, password) as UserData[];

            if (result.length > 0) {
                const { user_id, email, password, username } = result[0];
                return new User(user_id, email, password, username);
            }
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
    };

    public async create(): Promise<boolean> {
        const result: UserData[] = await api.queryDatabase("INSERT INTO user (email, password, username) VALUES(?, ?, ?)", this._email, this._password, this.username) as UserData[];
        return result.length > 0;
    }

    public async update(): Promise<boolean> {
        const result: UserData[] = await api.queryDatabase("UPDATE users SET username = ?, password = ? WHERE id = ?", this._username, this._password, this._id) as UserData[];
        return result.length > 0;
    }

    public async delete(): Promise<boolean> {
        const result: UserData[] = await api.queryDatabase("DELETE FROM user WHERE id = ?", this._id) as UserData[];
        return result.length > 0;
    }

    public get id(): number {
        return this._id;
    };

    public get email(): string {
        return this._email;
    };

    public set email(email: string) {
        this._email = email;
    };

    public get password(): string {
        return this._password;
    };

    public set password(password: string) {
        this._password = password;
    };

    public get username(): string {
        return this._username;
    };

    public set username(username: string) {
        this._username = username;
    };
}
