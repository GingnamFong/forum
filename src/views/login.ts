import { api, url } from "@hboictcloud/api";
import { LoginController } from "../controllers/LoginController";
import { Nav } from "../models/Nav";

try {
    // TODO: Pas de .env bestanden aan met de gegevens van HBO-ICT.Cloud
    api.configure({
        url: "https://api.hbo-ict.cloud",
        apiKey: VITE_HBOICTCLOUD_APIKEY,
        database: VITE_HBOICTCLOUD_DATABASE,
        environment: VITE_HBOICTCLOUD_ENVIRONMENT,
    });

    const loginPageElement: HTMLElement = document.querySelector(".loginPage")!;
    new LoginController(loginPageElement);

    new Nav("nav");

    document.querySelector(".redirect-button")?.addEventListener("click", () => {
        url.redirect("register.html");
    });
}
catch (reason) {
    console.error(reason);
}
