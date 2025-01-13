import "../hicConfig";
import { api, url } from "@hboictcloud/api";
import { Nav } from "../models/Nav";
import { User } from "../models/User";
import { ReplyController } from "../controllers/ReplyController";
import { Post } from "../models/Post";
import hljs from "highlight.js";
import "highlight.js/styles/atom-one-dark.css";

new Nav("nav");

async function fetchPost(): Promise<void> {
    const postContainer: HTMLDivElement = document.getElementById("postContainer") as HTMLDivElement;

    // Krijg de post-id uit de URL
    // const urlParams: URLSearchParams = new URLSearchParams(window.location.search);
    // const postId: string | null = urlParams.get("id");
    const postId: number = Number(url.getFromQueryString("id"));

    if (!postId) {
        postContainer.innerHTML = "<p>Post-ID ontbreekt in de URL.</p>";
        return;
    }

    try {
        // Vraag details van de post op uit de database
        const result: Post[] = await api.queryDatabase(`SELECT * FROM post WHERE post_id = ${postId}`) as Post[];
        if (!Array.isArray(result) || result.length === 0) {
            postContainer.innerHTML = "<p>Post niet gevonden.</p>";
            return;
        }

        const post: Post = await Post.getPostById(Number(postId)) as Post;
        document.title = post.title;

        // Toon de desbetreffende details
        const user: User | undefined = await User.getUserById(post.userId);
        postContainer.innerHTML = `
            <div class="question-header">
                <small class="question-date">Gepubliceerd: ${new Date(post.date).toLocaleString()}</small>
                <h1 class="question-title">${post.title}</h1>
                <p class="question-description">
                    ${post.description}
                </p>
                ${
                post.code
                    ? `<span class="code-block">
                            <pre><code>${post.code}</code></pre>
                        </span> `
                    : ""
                }
                <div class="question-author">
                    <div class="post-author">
                        ${user
                            ? `<img 
                                src="${user.photo ? user.photo : "assets/img/default-profile.jpg"}" 
                                alt=""
                            >`
                            : ""}
                        <div class="author-information">
                        ${user
                            ? `<h4 class="author-name">
                                    ${user.username ? user.username : "Onbekende Gebruiker"} 
                                    ${user.expertise ? `(${user.expertise})` : ""}
                                </h4>`
                            : ""}                        
                        </div>
                    </div>
                    <button class="new-question primary">Reageren</button>
                </div>
            </div> `;

        // Selecteer elke `pre code` en gebruikt highlight om kleur te geven aan de code snippet
        postContainer.querySelectorAll("pre code").forEach(block => {
            hljs.highlightElement(block as HTMLElement);
        });

        // Toon de antwoorden met de desbetreffende containerId
        await ReplyController.renderReplies(postId, "replyContainer");

        // Functionaliteit om een reactie te geven
        const replyForm: HTMLFormElement = document.getElementById("popupReplyForm") as HTMLFormElement;
        replyForm.onsubmit = async event => {
            event.preventDefault();
            const replyDescription: string = (document.getElementById("popupReplyDescription") as HTMLInputElement).value.trim();
            const replyCode: string = (document.getElementById("popupReplyCode") as HTMLInputElement).value.trim();

            if (!replyDescription) {
                alert("Reactiebeschrijving is vereist.");
                return;
            }

            // Confirm popup
            const isSure: boolean = confirm("Weet je zeker dat je deze reactie wilt indienen?");
            if (!isSure) return;

            try {
                await ReplyController.handleReplySubmission(Number(postId), replyDescription, replyCode, "replyContainer");
                (document.getElementById("popupReplyDescription") as HTMLInputElement).value = "";
                (document.getElementById("popupReplyCode") as HTMLInputElement).value = "";
                document.getElementById("popup")?.classList.remove("active");
            }
            catch (error) {
                console.error("Error submitting reply:", error);
                alert("Reactie versturen is mislukt. Probeer het opnieuw.");
            }
        };
    }
    catch (error) {
        console.error("Error fetching post:", error);
        postContainer.innerHTML = "<p>Het laden van de post is mislukt. Probeer het later opnieuw.</p>";
    }

    // Show the popup when the 'Reply' button is clicked
    document.querySelector(".new-question")?.addEventListener("click", () => {
        document.getElementById("popup")?.classList.toggle("active");
    });

    document.getElementById("popup-close")?.addEventListener("click", () => {
        document.getElementById("popup")?.classList.toggle("active");
    });
}

document.addEventListener("DOMContentLoaded", fetchPost);
