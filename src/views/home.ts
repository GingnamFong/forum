const sessionData: string | null = sessionStorage.getItem("sessionKey");

interface SessionData {
    userData: {
        username: string;
    };
}

if (sessionData) {
    const parsedData: SessionData = JSON.parse(sessionData) as SessionData;
    console.log(parsedData.userData.username);

    document.querySelector(".username")!.innerHTML = parsedData.userData.username;
}
else {
    alert("Geen sessie gevonden. Log opnieuw in.");
}
