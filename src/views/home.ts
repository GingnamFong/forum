import { api } from "@hboictcloud/api";
import { Post } from "../models/Post";

try {
    api.configure({
        url: "https://api.hbo-ict.cloud",
        apiKey: VITE_HBOICTCLOUD_APIKEY,
        database: VITE_HBOICTCLOUD_DATABASE,
        environment: VITE_HBOICTCLOUD_ENVIRONMENT,
    });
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
        // console.log(parsedData.userData);

        document.querySelector(".username")!.innerHTML = `${parsedData.userData.first_name} ${parsedData.userData.last_name}`;

        // const allPosts: HTMLDivElement | null = document.getElementById("posts");
        const titleHolder: HTMLInputElement = document.getElementById("titleHolder") as HTMLInputElement;
        const descriptionHolder: HTMLInputElement = document.getElementById("textHolder") as HTMLInputElement;
        const submitQuestion: HTMLButtonElement = document.querySelector(".submitQuestion")!;

        submitQuestion.addEventListener("click", async () => {
            // Nieuwe Post instantie aanmaken
            // const newPost: Post = new Post(titleHolder.value, descriptionHolder.value, parsedData.userData.id, 1);
            // newPost.savePost

            const success: boolean = await Post.savePost(titleHolder.value, descriptionHolder.value, parsedData.userData.id);

            if (success) {
                console.log("Post succesvol opgeslagen.");
                alert("Post succesvol opgeslagen!");

                // Eventueel de inputvelden leegmaken na succesvol opslaan
                titleHolder.value = "";
                descriptionHolder.value = "";
            }
            else {
                console.error("Fout bij het opslaan van de post.");
                titleHolder.value = "";
                descriptionHolder.value = "";
                // alert("Er is iets misgegaan bij het opslaan van de post. Probeer het opnieuw.");
            }
        });
    }
    else {
        alert("Geen sessie gevonden. Log opnieuw in.");
    }
}
catch (error) {
    console.error(error);
}
