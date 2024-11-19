import { api } from "@hboictcloud/api";

type UserQuery = {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    password: string;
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
        return true;
    };

    public async doesUserExistForUsername(username: string): Promise<boolean | undefined> {
        return true;
    };

    public async getUserById(id: number): Promise<User | undefined> {
        return;
    }

    public getUserByEmailAndPassword(email: string, password: string): Promise<User | undefined> {
        return;
    };

    public create(): Promise<boolean> {
        return true;
    }

    public async update(): Priomise<boolean> {
        return true;
    }

    public async delete(): Promise<boolean> {
        return true;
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
