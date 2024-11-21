import { url } from "@hboictcloud/api";

const sessionData: string | null = sessionStorage.getItem("sessionKey");

interface SessionData {
    userData: {
        username: string;
        first_name: string;
        last_name: string;
    };
}

if (sessionData) {
    const parsedData: SessionData = JSON.parse(sessionData) as SessionData;
    console.log(parsedData.userData);

    document.querySelector(".username")!.innerHTML = `${parsedData.userData.first_name} ${parsedData.userData.last_name}`;

    // const logOutElement: HTMLButtonElement = document.getElementById("logOut") as HTMLButtonElement;
    // logOutElement.addEventListener("click", () => {
    //     logOutElement.innerHTML = "Are you sure? <button class='sure'>Yes</button> | <button>No</button>";
    //     document.querySelector(".sure")?.addEventListener("click", () => {
    //         sessionStorage.removeItem("sessionKey");
    //         url.redirect("index.html");
    //     });
    // });
}
else {
    alert("Geen sessie gevonden. Log opnieuw in.");
}
