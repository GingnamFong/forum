import { api, url } from "@hboictcloud/api";

try {
    // TODO: Pas de .env bestanden aan met de gegevens van HBO-ICT.Cloud
    api.configure({
        url: "https://api.hbo-ict.cloud",
        apiKey: VITE_HBOICTCLOUD_APIKEY,
        database: VITE_HBOICTCLOUD_DATABASE,
        environment: VITE_HBOICTCLOUD_ENVIRONMENT,
    });

    const usernameInput: HTMLInputElement = document.getElementById("usernameInput") as HTMLInputElement;
    const passwordInput: HTMLInputElement = document.getElementById("passwordInput") as HTMLInputElement;
    const loginButtonElement: HTMLButtonElement = document.getElementById("loginButton") as HTMLButtonElement;

    loginButtonElement.addEventListener("click", () => {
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
    });
}
catch (reason) {
    console.error(reason);
}
