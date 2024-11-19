import { api, url } from "@hboictcloud/api";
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
            const emailValue: string = emailInput.value;
            const passwordValue: string = passwordInput.value;
            const user: User | null = await User.getUserByEmailAndPassword(emailValue, passwordValue);

            if (user) {
                url.redirect("home.html");
                console.log("werkt");
                document.querySelector(".dashboard")!.innerHTML = `hello ${user.username}`;
            }
            else {
                alert("Ongeldige gebruikersnaam of wachtwoord. Probeer opnieuw.");
            }
        }
        catch (error) {
            console.log(error);
        };
    };
}
