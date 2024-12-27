import { url } from "@hboictcloud/api";
import { User } from "./User";
import { navLinks, navDropdownLinks } from "../components/navLinks";

const sessionData: string = sessionStorage.getItem("sessionKey") as string;

interface SessionData {
    userData: {
        id: number;
        username: string;
        first_name: string;
        last_name: string;
    };
}
export class Nav {
    private _view: HTMLElement;

    public constructor(viewId: string) {
        this._view = document.getElementById(viewId) as HTMLElement;
        void this.renderNav();
    }

    private async renderNav(): Promise<void> {
        const parsedData: SessionData = JSON.parse(sessionData) as SessionData;

        // Er is een sessieKey beschikbaar: HTML voor ingelogde gebruikers wordt weergegeven
        if (sessionData) {
            this._view.innerHTML = `
            <div class="container">
                <div class="inner">
                    <div class="logo">
                        <img src="assets/img/full-logo.svg" alt="xchange logo">
                    </div>
                    <div class="data" id="nav-data">
                        <ul class="links">
                            ${navLinks.map(link => { return `<li class="link"><a href="${link.url}">${link.title}</a></li>`; }).join("")}
                        </ul>

                        <div class="actions">
                            <div class="userActions" id="userActions">
                                <img class="userPhoto" src="${await User.getPhotoById(parsedData.userData.id) || "assets/img/default-profile.jpg"}" alt="profile photo">
                                <div class="userPart" id="toggleDropdown">
                                    <h5 class="userName">${await User.getUsernameById(parsedData.userData.id)}</h5>
                                    <img class="dropdownIcon" src="assets/img/icons/chevron-down.svg" alt="">
                                </div>

                                <div class="dropdown" id="dropdown">
                                    <div class="dropdownContent">
                                        ${navDropdownLinks.map(link => { return `<li class="dropdownLink" id="${link.id}"><a class="dropdownLinkData" href="${link.url}"><img src="${link.icon}" alt="">${link.title}</a></li>`; }).join("")}
                                    </div>
                                </div>
                            </div> 
                        </div>
                    </div>
                    <div class="navToggle" id="nav-toggle">
                        <img src="assets/img/icons/menu.svg">
                    </div>
                </div>
            </div>
            `;
            this.toggleDropdown();
            this.logoutListener();
            this.mobileNavListener();
        }

        // Er is GEEN sessieKey beschikbaar: HTML voor niet-ingelogde gebruikers wordt weergegeven
        else {
            // Als de gebruiker op de login- of registratiepagina is, wordt specifieke navigatie getoond
            if (window.location.pathname.includes("login.html") || window.location.pathname.includes("register.html")) {
                this._view.innerHTML = `
                <div class="container">
                    <div class="inner">
                        <div class="logo">
                            <img src="assets/img/full-logo.svg" alt="xchange logo">
                        </div>
                        <div class="data">
                            <ul class="links">
                                ${navLinks.filter(link => link.title !== "Vragen").map(link => { return `<li class="link"><a href="${link.url}">${link.title}</a></li>`; }).join("")}
                            </ul>

                        </div>
                    </div>
                </div>            
                `;
            }
            // Standaardnavigatie voor gebruikers die voor het eerst op de pagina komen
            else {
                this._view.innerHTML = `
                <div class="container">
                    <div class="inner">
                        <div class="logo">
                            <img src="assets/img/full-logo.svg" alt="xchange logo">
                        </div>
                        <div class="data">
                            <ul class="links">
                                ${navLinks.filter(link => link.title !== "Vragen").map(link => { return `<li class="link"><a href="${link.url}">${link.title}</a></li>`; }).join("")}
                            </ul>

                            <div class="actions">
                                <div class="button-group" id="buttonGroup">
                                    <a href="login.html" class="button secundary">Inloggen</a>
                                    <a href="register.html" class="button primary">Registreren</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>            
                `;
            }
        }
    }

    private toggleDropdown(): void {
        const dropdownContainer: HTMLElement = document.getElementById("dropdown")!;
        const dropdownToggle: HTMLElement | null = document.getElementById("toggleDropdown");

        if (dropdownToggle) {
            dropdownToggle.addEventListener("click", event => {
                // Zorgt ervoor dat klikken binnen het dropdown-element geen onverwachte interacties veroorzaakt
                event.stopPropagation();
                dropdownContainer.classList.toggle("drop");
            });

            // Functionaliteit om dropdown te sluiten wanneer er buiten het dropdown-element wordt geklikt
            document.addEventListener("click", event => {
                if (!dropdownContainer.contains(event.target as Node) && !dropdownToggle.contains(event.target as Node)) {
                    dropdownContainer.classList.remove("drop");
                }
            });
        }
    }

    private logoutListener(): void {
        const logoutButton: HTMLButtonElement = document.getElementById("logoutButton") as HTMLButtonElement;
        logoutButton.addEventListener("click", () => {
            // Bevestiging voor het uitloggen
            const confirmatinMsg: string = "Weet je zeker dat je wilt uitloggen?";
            if (confirm(confirmatinMsg)) {
                // Verwijdert de sessieKey en leidt de gebruiker door naar de loginpagina
                sessionStorage.clear();
                url.redirect("login.html");
            }
            else {
                return;
            }
        });
    }

    private mobileNavListener(): void {
        const toggleBtn: HTMLDivElement = document.getElementById("nav-toggle") as HTMLDivElement;
        const container: HTMLDivElement = document.getElementById("nav-data") as HTMLDivElement;
        toggleBtn.addEventListener("click", () => {
            container.classList.toggle("active");
        });
    }
}
