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
    console.log(parsedData.userData.username);

    document.querySelector(".username")!.innerHTML = `${parsedData.userData.first_name} ${parsedData.userData.last_name}`;
}
else {
    alert("Geen sessie gevonden. Log opnieuw in.");
}
