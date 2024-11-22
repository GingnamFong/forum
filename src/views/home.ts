import { api } from "@hboictcloud/api";

try {
    // TODO: Pas de .env bestanden aan met de gegevens van HBO-ICT.Cloud
    api.configure({
        url: "https://api.hbo-ict.cloud",
        apiKey: VITE_HBOICTCLOUD_APIKEY,
        database: VITE_HBOICTCLOUD_DATABASE,
        environment: VITE_HBOICTCLOUD_ENVIRONMENT,
    });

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

    interface Post {
        title: string;
        description: string;
        date: string;
    }

    async function fetchAndRenderPosts(): Promise<void> {
        const postContainer: HTMLDivElement = document.getElementById("postContainer") as HTMLDivElement;

        try {
            // Query the database
            const posts = await api.queryDatabase("select * from post") as Post[]; // Ensure the response is typed

            // Clear any existing content in the container
            postContainer.innerHTML = "";

            // Check if there are posts to display
            if (!posts || posts.length === 0) {
                postContainer.innerHTML = "<p>No posts available.</p>";
                return;
            }

            // Iterate through the posts and render each one
            posts.forEach(post => {
                const postElement: HTMLDivElement = document.createElement("div");
                postElement.className = "post";

                postElement.innerHTML = `
                    <h3>${post.title}</h3>
                    <p>${post.description}</p>
                    <small>Posted on: ${new Date(post.date).toLocaleString()}</small>
                `;

                // Append the post element to the container
                postContainer.appendChild(postElement);
            });
        }
        catch (error) {
            console.error("Error fetching posts:", error);
            postContainer.innerHTML = "<p>Failed to load posts. Please try again later.</p>";
        }
    }

    document.addEventListener("DOMContentLoaded", fetchAndRenderPosts);
}
catch (error) {
    console.error("Error configuring API:", error);
    alert("Failed to configure API. Please try again later.");
}
