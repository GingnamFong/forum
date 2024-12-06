// import { api, url } from "@hboictcloud/api";
import "../hicConfig";
import { errorHandler } from "../handler/errorHandler";
import { api, url } from "@hboictcloud/api";
import * as bcrypt from "bcryptjs";
import { Nav } from "../models/Nav";

// Structuur die wordt gebruikt met het database, zodat er geen andere waardes kunnen worden ingevoerd
type UserData = {
    first_name: string;
    last_name: string;
    username: string;
    email: string;
    password: string; // This will store the hashed password
};

new Nav("nav");

const firstNameInput: HTMLInputElement = document.getElementById("first_name") as HTMLInputElement;
const lastNameInput: HTMLInputElement = document.getElementById("last_name") as HTMLInputElement;
const emailInput: HTMLInputElement = document.getElementById("email") as HTMLInputElement;
const usernameInput: HTMLInputElement = document.getElementById("username") as HTMLInputElement;
const passwordInput: HTMLInputElement = document.getElementById("password") as HTMLInputElement;

const registerButtonElement: HTMLButtonElement = document.getElementById("register-button") as HTMLButtonElement;
console.log(registerButtonElement);

registerButtonElement.addEventListener("click", async () => {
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
});

document.querySelector(".redirect-button")?.addEventListener("click", () => {
    url.redirect("login.html");
});
