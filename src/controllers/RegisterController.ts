import { url, api } from "@hboictcloud/api";
import { UserData } from "../models/User";
import { errorHandler } from "../handler/errorHandler";
import * as bcrypt from "bcryptjs";

export class RegisterController {
    public constructor() {
        const registerButtonElement: HTMLButtonElement = document.getElementById("register-button") as HTMLButtonElement;
        registerButtonElement.addEventListener("click", () => this.onClickRegister());

        document.addEventListener("keypress", async (e: KeyboardEvent) => {
            if (e.key === "Enter") {
                await this.onClickRegister();
            }
        });
    }

    private async onClickRegister(): Promise<void> {
        const firstNameInput: HTMLInputElement = document.getElementById("first_name") as HTMLInputElement;
        const lastNameInput: HTMLInputElement = document.getElementById("last_name") as HTMLInputElement;
        const emailInput: HTMLInputElement = document.getElementById("email") as HTMLInputElement;
        const usernameInput: HTMLInputElement = document.getElementById("username") as HTMLInputElement;
        const passwordInput: HTMLInputElement = document.getElementById("password") as HTMLInputElement;

        const existingEmail: UserData[] = await api.queryDatabase("SELECT email FROM user WHERE email = ?", emailInput.value) as UserData[];

        if (!emailInput.value && !passwordInput.value && !usernameInput.value) {
            errorHandler(document.querySelector(".usernameError") as HTMLSpanElement, "* Voeg een gebruikersnaam toe");
            errorHandler(document.querySelector(".emailError") as HTMLSpanElement, "* Voeg een email toe");
            errorHandler(document.querySelector(".passwordError") as HTMLSpanElement, "* Voeg een sterk wachtwoord toe");
            return;
        }

        if (existingEmail.length > 0) {
            errorHandler(document.querySelector(".emailError") as HTMLSpanElement, "* Deze email bestaat al");
            return;
        }

        const existingUsername: UserData[] = await api.queryDatabase("SELECT username FROM user WHERE username = ?", usernameInput.value) as UserData[];
        if (existingUsername.length > 0) {
            errorHandler(document.querySelector(".usernameError") as HTMLSpanElement, "* Gebruikersnaam bestaal al. Kies wat anders");
            return;
        }

        if (!passwordInput.value) {
            errorHandler(document.querySelector(".passwordError") as HTMLSpanElement, "* Een wachtwoord is vereist");
            return;
        }

        const saltRounds: number = 10;
        let hashedPassword: string;
        try {
            hashedPassword = await bcrypt.hash(passwordInput.value, saltRounds);
        }
        catch (error) {
            console.error("Error hashing password:", error);
            return;
        }

        // Insert the new user with the hashed password
        const result: UserData[] = await api.queryDatabase(
            "INSERT into user(first_name, last_name, email, username, password) VALUES (?, ?, ?, ?, ?)",
            firstNameInput.value, lastNameInput.value, emailInput.value, usernameInput.value, hashedPassword
        ) as UserData[];

        console.log(result);
        url.redirect("login.html");

        // const sendEmail: string = await api.sendEmail({
        //     from: {
        //         name: "Code Exchange",
        //         address: "hbo@ict.cloud",
        //     },
        //     to: [
        //         {
        //             name: "Ramzus hagus",
        //             address: emailInput.value,
        //         },
        //     ],
        //     subject: "Welkom bij Code Exchange!",
        //     html: "<h1>Hello Lennard!</h1><p>This is an email :)</p>",
        // });
    }

    public redirectToLogin(): void {
        document.querySelector(".redirect-button")?.addEventListener("click", () => {
            url.redirect("login.html");
        });
    }
}
