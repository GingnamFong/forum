import { url } from "@hboictcloud/api";
import { User } from "../models/User";

export class LoginController {
    private _view: HTMLElement;

    public constructor(viewElement: HTMLElement) {
        this._view = viewElement;

        const loginButtonElement: HTMLButtonElement = document.getElementById("loginButton") as HTMLButtonElement;
        loginButtonElement.addEventListener("click", () => this.onClickLogin());
    }

    private async onClickLogin(): Promise<void> {
        try {
            const emailInput: HTMLInputElement = document.getElementById("emailInput") as HTMLInputElement;
            const passwordInput: HTMLInputElement = document.getElementById("passwordInput") as HTMLInputElement;

            if (!emailInput.value && !passwordInput.value) {
                alert("username & wachtwoord ontbreekt");
                return;
            }

            if (!emailInput.value) {
                alert("voeg username toe");
                return;
            }

            if (!passwordInput.value) {
                alert("voeg wachtwoord toe");
                return;
            };

            // Controleer de ingevoerde gegevens in de database
            const user: User | null = await User.getUserByEmailAndPassword(emailInput.value, passwordInput.value);

            if (user) {
                const sessionData: object = {
                    sessionKey: this.generateSessionKey(), // Genereer een unieke sessiesleutel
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
                alert("Ongeldige gebruikersnaam of wachtwoord. Probeer opnieuw.");
            }
        }
        catch (error) {
            console.log(error);
        };
    };

    private generateSessionKey(): string {
        return Math.random().toString(36).substring(2) + Date.now().toString(36);
    }
}
