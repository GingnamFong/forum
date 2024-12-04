import { api, url } from "@hboictcloud/api";
import { LoginController } from "../controllers/LoginController";
import { Nav } from "../models/Nav";

try {
    api.configure({
        url: "https://api.hbo-ict.cloud",
        apiKey: VITE_HBOICTCLOUD_APIKEY,
        database: VITE_HBOICTCLOUD_DATABASE,
        environment: VITE_HBOICTCLOUD_ENVIRONMENT,
    });

    new LoginController();
    new Nav("nav");

    document.querySelector(".redirect-button")?.addEventListener("click", () => {
        url.redirect("register.html");
    });
}
catch (reason) {
    console.error(reason);
}
