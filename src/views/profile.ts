import "../hicConfig";
import { api } from "@hboictcloud/api";
import { Nav } from "../models/Nav";
import { User } from "../models/User";

new Nav("nav");

const sessionData: string | null = sessionStorage.getItem("sessionKey");

interface SessionData {
    userData: {
        id: number;
        username: string;
        first_name: string;
        last_name: string;
    };
}

if (sessionData) {
    const parsedData: SessionData = JSON.parse(sessionData) as SessionData;
    const user: User = await User.getUserById(parsedData.userData.id);
    console.log(user);

    const leftContainer: HTMLDivElement = document.getElementById("profile-part") as HTMLDivElement;
    leftContainer.innerHTML = `
    <div class="left box own">
        <div class="info">
            <img src="${user.photo}" alt="" class="user-photo">
            <div class="part">
                <div class="user-info">
                    <div class="stack2">
                        <h2 class="info">Jouw foto</h2>
                        <h5 class="description">Dit wordt getoond op je profiel</h5>
                    </div>
                </div>
            </div>
            <div class="actions">
                <button class="edit upload" id="upload">Upload</button>
                <button class="edit primary" id="profile">Opslaan</button>
            </div>
        </div>
    </div>`;

    const rightContainer: HTMLDivElement = document.getElementById("info-part") as HTMLDivElement;
    rightContainer.innerHTML = `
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
                        <small class="tag">Ervaring</small>
                        <h3 class="experience">${user.experience || "Ontbreekt"}</h3> 
                        <input class="inputField" type="number" name="experience" id="experience" value="${user.experience || ""}">
                    </div>
                </div>
                <div class="section">
                    <small class="tag">Geboortedatum</small>
                    <h3 class="birthdate">${user.birthdate || "Ontbreekt"}</h3> 
                    <input class="inputField" type="date" name="birthdate" id="birthdate" value="${user.birthdate}">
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
            console.log("Wijzigingen geannuleerd door de gebruiker.");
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
            birthdate: string | Date;
        } = {
            first_name: firstNameInput?.value || user.first_name,
            last_name: lastNameInput?.value || user.last_name,
            email: emailInput?.value || user.email,
            username: usernameInput?.value || user.username,
            expertise: expertiseInput?.value || user.expertise || "",
            experience: experienceInput?.value ? parseInt(experienceInput.value) : user.experience,
            birthdate: birthdateInput?.value
                ? new Date(birthdateInput.value).toISOString().split("T")[0]
                : user.birthdate,
        };

        // Log de ingevulde waarden naar de console
        console.log("Nieuwe gegevens:", updatedData);
        console.log(await User.updateUser(updatedData, parsedData.userData.id));

        // Roep de updateUser methode aan om de gegevens op te slaan in de database
        const updateSuccess: boolean = await User.updateUser(updatedData, parsedData.userData.id);
        if (updateSuccess) {
            console.log("Gebruiker succesvol bijgewerkt!");
        }
        else {
            console.error("Er is iets misgegaan bij het updaten van de gebruiker.");
        }

        // Sluit de bewerkingsvelden af en verberg de opslaan knop
        const sections: NodeListOf<HTMLDivElement> = document.querySelectorAll(".section");
        sections.forEach(section => section.classList.remove("show"));
        document.getElementById("saveInfo")!.style.display = "none";
    });
}
else {
    console.log("GEEN SESSIONDATA TOON HTML");
}
