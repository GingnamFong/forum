import { api } from "@hboictcloud/api";
import * as bcrypt from "bcryptjs";

export type UserData = {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    username: string;
    photo: string;
    experience: number;
    expertise: string;
    birthdate: Date;
};

export class User {
    private _id: number;
    private _email: string;
    private _password: string;
    private _username: string;
    private _firstName: string;
    private _lastName: string;
    private _photo: string;
    public experience: number;
    public expertise: string;
    public birthdate: Date;

    public constructor(id: number, email: string, password: string, username: string, firstName: string, lastName: string, photo: string, expertise: string, experience: number, birthdate: Date) {
        this._id = id;
        this._email = email;
        this._password = password;
        this._username = username;
        this._firstName = firstName;
        this._lastName = lastName;
        this._photo = photo;
        this.expertise = expertise;
        this.experience = experience;
        this.birthdate = birthdate;
    };

    public async doesUserExistForEmail(email: string): Promise<boolean | undefined> {
        try {
            const result: UserData[] = await api.queryDatabase("SELECT * FROM user WHERE email = ?", email) as UserData[];
            return result.length > 0;
        }
        catch (error: unknown) {
            if (error instanceof Error) {
                console.log(error.message);
            }
            else {
                console.log("An unknown error occurred.");
            }
            return true;
        }
    };

    public async doesUserExistForUsername(username: string): Promise<boolean | undefined> {
        const result: UserData[] = await api.queryDatabase("SELECT * FROM user WHERE username = ?", username) as UserData[];
        return result.length > 0;
    };

    public static async getUserById(id: number): Promise<User | undefined> {
        const result: UserData[] = await api.queryDatabase("SELECT * FROM user WHERE user_id = ?", id) as UserData[];

        if (result.length > 0) {
            const { user_id, email, password, username, first_name, last_name, photo, experience, expertise, birthdate } = result[0];
            return new User(user_id, email, password, username, first_name, last_name, photo, expertise, experience, birthdate);
        }
        return undefined;
    }

    public static async getUsernameById(id: number): Promise<string | undefined> {
        const result: UserData[] = await api.queryDatabase("SELECT username FROM user WHERE user_id = ?", id) as UserData[];

        if (result.length > 0) {
            return result[0].username;
        }
        return undefined;
    }

    public static async getPhotoById(id: number): Promise<string | undefined> {
        const result: { photo: string }[] = await api.queryDatabase("SELECT photo FROM user WHERE user_id = ?", id) as { photo: string }[];

        if (result.length > 0) {
            return result[0].photo;
        }
        return undefined;
    }

    public static async getUserByEmailAndPassword(email: string, password: string): Promise<User | null> {
        try {
            const result: UserData[] = await api.queryDatabase("SELECT * FROM user WHERE email = ?", email) as UserData[];

            if (result.length > 0) {
                const { user_id, email, password: hashedPassword, username, first_name, last_name, photo, expertise, experience, birthdate } = result[0];

                // Use bcrypt.compare to check the password
                const isPasswordMatch: boolean = await bcrypt.compare(password, hashedPassword);
                if (isPasswordMatch) {
                    return new User(user_id, email, password, username, first_name, last_name, photo, expertise, experience, birthdate);                }
                else {
                    return null; // Password does not match
                }
            }
            return null; // No user found with the given email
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

    public static async updateUser(
        updatedData: { first_name: string; last_name: string; email: string; username: string; expertise: string; experience: number; birthdate: Date | string },
        id: number
    ): Promise<boolean> {
        try {
            const result: { affectedRows: number } = await api.queryDatabase(
                "UPDATE user SET first_name = ?, last_name = ?, email = ?, username = ?, expertise = ?, experience = ?, birthdate = ? WHERE user_id = ?",
                updatedData.first_name,
                updatedData.last_name,
                updatedData.email,
                updatedData.username,
                updatedData.expertise,
                updatedData.experience,
                updatedData.birthdate,
                id
            ) as { affectedRows: number };
            return result.affectedRows > 0;
        }
        catch (error) {
            console.error("Fout bij het updaten van de gebruiker:", error);
            return false;
        }
    }

    public async create(): Promise<boolean> {
        const result: UserData[] = await api.queryDatabase("INSERT INTO user (email, password, username) VALUES(?, ?, ?)", this._email, this._password, this.username) as UserData[];
        return result.length > 0;
    }

    // argumenten toevoegen voor wat de user wilt toevoegen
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

    public set id(id: number) {
        this._id = id;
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

    public get first_name(): string {
        return this._firstName;
    };

    public set first_name(first_name: string) {
        this._firstName = first_name;
    };

    public get last_name(): string {
        return this._lastName;
    };

    public set last_name(last_name: string) {
        this._lastName = last_name;
    };

    public set photo(photo: string) {
        this._photo = photo;
    };

    public get photo(): string {
        return this._photo;
    };
}
