// import { publicDecrypt } from "crypto";
import { User } from "../models/User";
import { Nav } from "../models/Nav";
import { api, url } from "@hboictcloud/api";
import Compressor from "compressorjs";
import { parse } from "path";

const sessionData: string | null = localStorage.getItem("sessionKey");

interface SessionData {
    userData: {
        id: number;
        username: string;
        first_name: string;
        last_name: string;
    };
}

function formatDate(date: string): string {
    const [year, month, day] = date.split("-");
    return `${year}/${month}/${day}`;
}

export class ProfileController {
    public _view: HTMLElement;

    public constructor(viewElement: string) {
        this._view = document.getElementById(viewElement) as HTMLElement;
        void this.renderView();
    }

    private async renderView(): Promise<void> {
        if (sessionData) {
            this._view.innerHTML = `
                    <main class="small-container">
                        <div class="heading">
                            <h1 class="title">Bewerk jouw profiel</h1>
                        </div>
                
                        <div class="profile">
                            <div id="profile-part"></div>
                            <div id="info-part"></div>
                            <div id="delete-part"></div>
                        </div>
                    </main>`;
            await this.renderContent();
        }
        else {
            this._view.innerHTML = `<main class='small-container' style='text-align: center'>
                <h1>Jij hoort hier niet te zijn</h1>
                <p>Log eerst in om data te tonen</p>
            </main>`;
        }
    }

    private async renderContent(): Promise<void> {
        if (!sessionData) {
            throw new Error("Session data is not available");
        }
        const parsedData: SessionData = JSON.parse(sessionData) as SessionData;
        const user: User | undefined = await User.getUserById(parsedData.userData.id);

        if (!user) {
            throw new Error("User is not found");
        }

        const profilePartContainer: HTMLDivElement = document.getElementById("profile-part") as HTMLDivElement;
        profilePartContainer.innerHTML = `
        <div class="left box own">
            <div class="info">
                <img src="${user.photo || "assets/img/default-profile.jpg"}" alt="" class="user-photo">
                <div class="part">
                    <div class="user-info">
                        <div class="stack2">
                            <h2 class="info">Jouw foto</h2>
                            <h5 class="description">Dit wordt getoond op je profiel</h5>
                        </div>
                    </div>
                </div>
                <div class="user-photo-actions">
                    <input id="fileUpload" type="file" name="photo" style="display: none;" />
                    <label for="fileUpload" class="custom-file-upload">Upload</label>
                    <button id="submit" class="custom-file-save" style="display: none;">Opslaan</button>
                </div> 
            </div>
        </div>`;

        document.getElementById("fileUpload")?.addEventListener("click", () => {
            this.handleFileUpload();
        });

        const infoPartContainer: HTMLDivElement = document.getElementById("info-part") as HTMLDivElement;
        infoPartContainer.innerHTML = `
        <div class="box">
            <div class="info">
                <div class="sections">
                    <div class="section double">
                        <div class="sect">
                            <small class="tag">Voornaam</small>
                            <h3 class="full-name">${user.first_name}</h3> 
                            <input class="inputField" type="text" name="first_name" id="" value="${user.first_name}">
                        </div>
                        <div class="sect">
                            <small class="tag">Achternaam</small>
                            <h3 class="full-name">${user.last_name}</h3> 
                            <input class="inputField" type="text" name="last_name" id="" value="${user.last_name}">
                        </div>
                    </div>
                    <div class="section double">
                        <div class="sect">
                            <small class="tag">Email</small>
                            <h3 class="full-name">${user.email}</h3> 
                            <input class="inputField" type="email" name="email" id="" value="${user.email}">
                        </div>
                        <div class="sect">
                            <small class="tag">Gebruikersnaam</small>
                            <h3 class="full-name">${user.username}</h3> 
                            <input class="inputField" type="text" name="username" id="" value="${user.username}">
                        </div>
                    </div>
                    <div class="section double">
                        <div class="sect">
                            <small class="tag">Expertise</small>
                            <h3 class="expertise">${user.expertise || "Ontbreekt"}</h3>
                            <input class="inputField" type="text" name="expertise" id="" value="${user.expertise || ""}">
                        </div>
                        <div class="sect">
                            <small class="tag">Ervaring (jaren)</small>
                            <h3 class="experience">${user.experience || "Ontbreekt"}</h3> 
                            <input class="inputField" type="number" name="experience" id="experience" value="${user.experience || "0"}" max="100">
                        </div>
                    </div>
                    <div class="section">
                        <small class="tag">Geboortedatum</small>
                        <h3 class="birthdate">${formatDate((user.birthdate as unknown as string).split("T")[0])}</h3>
                        <input class="inputField" type="date" name="birthdate"  id="birthdate" value="${formatDate((user.birthdate as unknown as string).split("T")[0])}">
                    </div>
                </div>
                <div class="actions">
                    <button class="edit upload" id="editInfo">Wijzig</button>
                    <button class="edit primary" id="saveInfo">Opslaan</button>
                </div>
            </div>
        </div>`;

        const editProfileInformationElement: HTMLButtonElement | null = document.getElementById("editInfo") as HTMLButtonElement;
        editProfileInformationElement.addEventListener("click", () => {
            const sections: NodeListOf<HTMLDivElement> = document.querySelectorAll(".section");
            sections.forEach(section => section.classList.add("show"));
            document.getElementById("saveInfo")!.style.display = "block";
        });

        const saveProfileInformationElement: HTMLButtonElement | null = document.getElementById("saveInfo") as HTMLButtonElement;
        saveProfileInformationElement.addEventListener("click", async () => {
            const userConfirmed: boolean = window.confirm("Weet je zeker dat je deze gegevens wilt wijzigen?");

            if (!userConfirmed) {
                return;
            }

            const firstNameInput: HTMLInputElement | null = document.querySelector("input[name=\"first_name\"]");
            const lastNameInput: HTMLInputElement | null = document.querySelector("input[name=\"last_name\"]");
            const emailInput: HTMLInputElement | null = document.querySelector("input[type=\"email\"]");
            const usernameInput: HTMLInputElement | null = document.querySelector("input[name=\"username\"]");
            const expertiseInput: HTMLInputElement | null = document.querySelector("input[name=\"expertise\"]");
            const experienceInput: HTMLInputElement | null = document.querySelector("input[name=\"experience\"]");
            const birthdateInput: HTMLInputElement | null = document.querySelector("input[name=\"birthdate\"]");

            const updatedData: {
                first_name: string;
                last_name: string;
                email: string;
                username: string;
                expertise: string;
                experience: number;
                birthdate: string;
            } = {
                first_name: firstNameInput?.value || user.first_name,
                last_name: lastNameInput?.value || user.last_name,
                email: emailInput?.value || user.email,
                username: usernameInput?.value || user.username,
                expertise: expertiseInput?.value || user.expertise || "",
                experience: experienceInput?.value ? parseInt(experienceInput.value) : user.experience,
                birthdate: birthdateInput?.value
                    ? formatDate(birthdateInput.value)
                    : formatDate(new Date(user.birthdate).toISOString().split("T")[0]),
            };
            await User.update(updatedData, parsedData.userData.id);

            // Sluit de bewerkingsvelden af en verberg de opslaan knop
            const sections: NodeListOf<HTMLDivElement> = document.querySelectorAll(".section");
            sections.forEach(section => section.classList.remove("show"));
            document.getElementById("saveInfo")!.style.display = "none";

            await this.renderContent();
            new Nav("nav");
        });

        const deleteProfileContainer: HTMLElement | null = document.getElementById("delete-part");
        if (deleteProfileContainer) {
            deleteProfileContainer.innerHTML = `
            <div class="left box own">
                <div class="info">
                    <div class="part">
                        <div class="user-info">
                            <div class="stack2">
                                <h2 class="info">Account verwijderen</h2>
                                <h5 class="description">Verwijder jouw account en al je persoonlijke gegevens. Jouw gegevens kunnen <b>niet</b> hersteld worden</h5>
                                
                            </div>
                        </div>
                    </div>

                    <button id="btn-delete" class="primary">Ik ben bewust van mijn actie</button>
                </div>
            </div>`;
        }

        document.getElementById("btn-delete")?.addEventListener("click", () => {
            this.handleAccountDelete();
        });
    }

    private handleFileUpload(): void {
        const parsedData: SessionData = JSON.parse(sessionData) as SessionData;

        const submitButton: HTMLElement | null = document.getElementById("submit");
        if (submitButton) {
            submitButton.style.display = "block";
        }
        document.getElementById("submit")?.addEventListener("click", () => {
            const fileInput: HTMLInputElement = document.getElementById("fileUpload") as HTMLInputElement;
            const file: File | undefined = fileInput.files?.[0];

            if (!file) {
                alert("Geen bestand geselecteerd");
                return;
            }

            new Compressor(file, {
                quality: 0.3,
                maxWidth: 800,
                maxHeight: 800,
                success: result => {
                    console.log("Compressed file", result);

                    // Zet de gecomprimeerde afbeelding om naar een Base64 string
                    const reader: FileReader = new FileReader();
                    reader.onloadend = async () => {
                        const compressedBase64: string = reader.result as string;

                        // Verstuur de gecomprimeerde afbeelding naar de server of database
                        const data: object = {
                            fileName: file.name,
                            extension: file.type.split("/")[1],
                            mimeType: file.type,
                            isImage: true,
                            url: compressedBase64,
                        };
                        console.log(data);
                        const call = await api.queryDatabase("UPDATE user SET photo = ? WHERE user_id = ? ", compressedBase64, parsedData.userData.id);
                        console.log("api call", call);

                        if (submitButton) {
                            submitButton.style.display = "none";
                        }
                        await this.renderContent();
                        new Nav("nav");
                    };
                    reader.readAsDataURL(result);
                },
                error(err) {
                    console.error("Compressie fout:", err);
                },
            });
        });
    }

    private handleAccountDelete(): void {
        const parsedData: SessionData = JSON.parse(sessionData) as SessionData;
        const buttonElement: HTMLButtonElement = document.getElementById("btn-delete") as HTMLButtonElement;

        // Initialiseer met een waarschuwende melding
        buttonElement.innerHTML = "Weet je zeker?";
        buttonElement.style.backgroundColor = "#1d444f";

        // Voeg een click-eventlistener toe voor de initiële actie
        buttonElement.addEventListener("click", () => {
            buttonElement.disabled = true; // Knop tijdelijk uitschakelen
            buttonElement.style.opacity = "0.7";
            buttonElement.style.cursor = "wait";

            // Na 2 seconden wordt de knop hersteld
            setTimeout(() => {
                buttonElement.disabled = false; // Knop heractiveren
                buttonElement.style.opacity = "1";
                buttonElement.style.cursor = "pointer";

                // Pas knop terug naar standaardstijl
                buttonElement.innerHTML = "Account verwijderen";
                buttonElement.style.backgroundColor = "#FF4D4F";

                // Voeg een tweede eventlistener toe om succes te loggen
                buttonElement.addEventListener("click", async () => {
                    buttonElement.innerHTML = "Totziens!";

                    // await api.queryDatabase("DELETE FROM user WHERE user_id = ?", parsedData.userData.id);
                    await User.delete(parsedData.userData.id);
                    localStorage.clear();
                    url.redirect("login.html");
                }, { once: true }); // Zorg dat deze listener slechts één keer wordt uitgevoerd
            }, 2000);
        });
    }
}
