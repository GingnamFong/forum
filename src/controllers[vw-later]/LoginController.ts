import { api, url } from "@hboictcloud/api";

export class LoginController {
    private _view: HTMLElement;

    public constructor(viewElement: HTMLElement) {
        this._view = viewElement;

        const loginButtonElement: HTMLButtonElement = document.getElementById("loginButton") as HTMLButtonElement;
        loginButtonElement.addEventListener("click", () => this.onClickLogin());
    }

    private onClickLogin(): void {
        try {
            const usernameInput: HTMLInputElement = document.getElementById("usernameInput") as HTMLInputElement;
            const passwordInput: HTMLInputElement = document.getElementById("passwordInput") as HTMLInputElement;

            if (!usernameInput.value && !passwordInput.value) {
                console.log("username & wachtwoord ontbreekt");
                return;
            }

            if (!usernameInput.value) {
                console.log("voeg username toe");
                return;
            }

            if (!passwordInput.value) {
                console.log("voeg wachtwoord toe");
                return;
            };

            url.redirect("home.html");
        }
        catch (error) {
            console.log(error);
        };
    }
}
