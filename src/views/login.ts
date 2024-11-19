import { api, url } from "@hboictcloud/api";
import { LoginController } from "../controllers[vw-later]/LoginController";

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
}
catch (reason) {
    console.error(reason);
}
