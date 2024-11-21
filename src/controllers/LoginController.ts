import { url } from "@hboictcloud/api";
import { User } from "../models/User";
import { errorHandler } from "../handler/errorHandler";

export class LoginController {
    private _view: HTMLElement;

    public constructor(viewElement: HTMLElement) {
        this._view = viewElement;

        const loginButtonElement: HTMLButtonElement = document.getElementById("loginButton") as HTMLButtonElement;
        loginButtonElement.addEventListener("click", () => this.onClickLogin());

        // Allow the user to login with the 'Enter' button
        document.addEventListener("keypress", async (e: KeyboardEvent) => {
            if (e.key === "Enter") {
                await this.onClickLogin();
            }
        });
    }

    private async onClickLogin(): Promise<void> {
        try {
            const emailInput: HTMLInputElement = document.getElementById("emailInput") as HTMLInputElement;
            const passwordInput: HTMLInputElement = document.getElementById("passwordInput") as HTMLInputElement;

            if (!emailInput.value && !passwordInput.value) {
                errorHandler(document.querySelector(".emailError") as HTMLSpanElement, "* Een <u>email</u> is verplicht!");
                errorHandler(document.querySelector(".passwordError") as HTMLSpanElement, "* Een <u>wachtwoord</u> is verplicht");
                return;
            }

            if (!emailInput.value) {
                errorHandler(document.querySelector(".emailError") as HTMLSpanElement, "* Een <u>email<u/> is verplicht!");
                return;
            }

            if (!passwordInput.value) {
                errorHandler(document.querySelector(".passwordError") as HTMLSpanElement, "* Een <u>wachtwoord</u> is verplicht");
                return;
            };

            // Checks if the email and passwords exists for a user in the database
            const user: User | null = await User.getUserByEmailAndPassword(emailInput.value, passwordInput.value);

            if (user) {
                // Genereate a sessionKey to store the data in.
                const sessionData: object = {
                    sessionKey: this.generateSessionKey(),
                    userData: {
                        id: user.id,
                        username: user.username,
                        first_name: user.first_name,
                        last_name: user.last_name,
                        email: user.email,
                    },
                };
                sessionStorage.setItem("sessionKey", JSON.stringify(sessionData));
                url.redirect("home.html");
            }
            else {
                errorHandler(document.querySelector(".loginError") as HTMLSpanElement, "* Deze gebruiker is niet bekend in ons systeem");
            }
        }
        catch (error) {
            console.log(error);
        };
    };

    // Generates a unique key for the sessionKey
    private generateSessionKey(): string {
        return Math.random().toString(36).substring(2) + Date.now().toString(36);
    }
}
