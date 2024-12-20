import { User } from "../models/User";
import { ReplyModel } from "../models/Reply";

export class ReplyController {
    public constructor() {
        console.log("reply controller");
    }

    public static async renderReplies(postId: string, containerId: string): Promise<void> {
        const replyContainer: HTMLDivElement = document.getElementById(containerId) as HTMLDivElement;

        try {
            const replies: ReplyModel[] = await ReplyModel.getRepliesByPostId(Number(postId));

            replyContainer.innerHTML = ""; // Clear previous content
            if (replies.length === 0) {
                replyContainer.innerHTML = "<p>No replies yet. Be the first to reply!</p>";
                return;
            }

            for (const reply of replies) {
                const replyElement: HTMLDivElement = document.createElement("div");
                replyElement.className = "reply";

                // Fetch the user information
                const username: string | undefined = await User.getUsernameById(Number(reply.userId));
                const expertise: string | undefined = (await User.getUserById(Number(reply.userId)))?.expertise;
                const userPhoto: string | undefined = await User.getPhotoById(Number(reply.userId));

                // Format the date
                const formattedDate: string = new Date(new Date(reply.date).getTime() - 60 * 60 * 1000).toLocaleString();

                replyElement.innerHTML = `
                <p class="response">${reply.description}</p>
                <!-- <span class="code-block">
                    <pre><code>CREATE TABLE Orders (
                        OrderID int NOT NULL,
                        OrderNumber int NOT NULL,
                        PersonID int,
                        PRIMARY KEY (OrderID),
                        FOREIGN KEY (PersonID) REFERENCES Persons(PersonID)
                    );</code></pre>
                </span> -->
                <div class="reply-author">
                    <img src="${userPhoto || "default-photo-url"}" alt="">
                    <div class="author-information">
                        <h4 class="reply-name">
                            ${username || "Unknown User"} 
                            ${expertise ? ` - ${expertise}` : ""}, 
                            ${formattedDate}
                        </h4>
                    </div>
                </div>`;

                replyContainer.appendChild(replyElement);
            }
        }
        catch (error) {
            console.error("Error rendering replies:", error);
            replyContainer.innerHTML = "<p>Failed to load replies. Please try again later.</p>";
        }
    }

    public static async handleReplySubmission(postId: number, replyDescription: string, replyTitle: string, replyContainerId: string): Promise<void> {
        const sessionData: string | null = sessionStorage.getItem("sessionKey");
        if (!sessionData) {
            alert("You must be logged in to reply.");
            window.location.href = "/login.html";
            return;
        }

        try {
            interface SessionData {
                userData: {
                    id: number;
                };
            }

            const parsedSessionData: SessionData = JSON.parse(sessionData) as SessionData;
            const userId: number = parsedSessionData.userData.id;

            const isSaved: boolean = await ReplyModel.saveReply(postId, replyDescription, userId, replyTitle);
            if (isSaved) {
                await this.renderReplies(postId, replyContainerId);
            }
            else {
                alert("Failed to submit reply.");
            }
        }
        catch (error) {
            console.error("Error submitting reply:", error);
            alert("An error occurred while submitting your reply.");
        }
    }

    public static async getAmountOfReplies(postId: number): Promise<number> {
        try {
            const replies: ReplyModel[] = await ReplyModel.getRepliesByPostId(postId);
            return replies.length;
        }
        catch (error) {
            console.error("Error getting amount of replies:", error);
            return 0;
        }
    }
}
