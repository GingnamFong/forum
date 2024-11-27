import { url } from "@hboictcloud/api";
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
        this.updateNav();
    }

    private updateNav(): void {
        const parsedData: SessionData = JSON.parse(sessionData) as SessionData;

        if (sessionData) {
            console.log("sessiekey beschikbaar");
            this._view.innerHTML = `
            <div class="container">
                <div class="inner">
                    <div class="logo">
                        <img src="assets/img/full-logo.svg" alt="xchange logo">
                    </div>
                    <div class="data">
                        <ul class="links">
                            ${navLinks.map(link => { return `<li class="link"><a href="${link.url}">${link.title}</a></li>`; }).join("")}
                        </ul>

                        <div class="actions">
                            <div class="userActions" id="userActions">
                                <img class="userPhoto" src="https://picsum.photos/200/200?1" alt="profile photo">
                                <div class="userPart" id="toggleDropdown">
                                    <h5 class="userName">${parsedData.userData.username}</h5>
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
                </div>
            </div>
            `;
            this.toggleDropdown();
            this.logoutListener();
        }
        else {
            if (window.location.href.includes("login.html") || window.location.href.includes("register.html")) {
                // Logica om buttons weg te halen
                console.log("haal login/register weg");
            }
            console.log("sessiekey NIET beschikbaar");
            this._view.innerHTML = `
            <div class="container">
                <div class="inner">
                    <div class="logo">
                        <img src="assets/img/full-logo.svg" alt="xchange logo">
                    </div>
                    <div class="data">
                        <ul class="links">
                            ${navLinks.map(link => { return `<li class="link"><a href="${link.url}">${link.title}</a></li>`; }).join("")}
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

    private toggleDropdown(): void {
        const dropdownContainer: HTMLElement = document.getElementById("dropdown")!;
        const dropdownToggle: HTMLElement | null = document.getElementById("toggleDropdown");

        if (dropdownToggle) {
            dropdownToggle.addEventListener("click", event => {
                event.stopPropagation();
                dropdownContainer.classList.toggle("drop");
            });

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
            // Handles the confirmation process for logging out
            const confirmatinMsg: string = "Weet je zeker dat je wilt uitloggen?";
            if (confirm(confirmatinMsg)) {
                sessionStorage.clear();
                url.redirect("login.html");
            }
            else {
                return;
            }
        });
    }
}
