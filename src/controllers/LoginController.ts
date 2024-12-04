import { url } from "@hboictcloud/api";
import { User } from "../models/User";
import { errorHandler } from "../handler/errorHandler";

export class LoginController {
    public constructor() {
        const loginButtonElement: HTMLButtonElement = document.getElementById("loginButton") as HTMLButtonElement;
        loginButtonElement.addEventListener("click", () => this.onClickLogin());

        // Gebruiker kan met het drukken van "Enter" inloggen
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

            // Bekijkt of de user bestaat in het database
            const user: User | null = await User.getUserByEmailAndPassword(emailInput.value, passwordInput.value);

            if (user) {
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

    // Genereert een unieke key voor de SessionData
    private generateSessionKey(): string {
        return Math.random().toString(36).substring(2) + Date.now().toString(36);
    }
}
