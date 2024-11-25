// interface SessionData {
//     userData: {
//         id: number;
//         username: string;
//         first_name: string;
//         last_name: string;
//     };
// }

// export class Nav {
//     private container: HTMLElement;

//     public constructor(containerId: string) {
//         this.container = document.getElementById(containerId) as HTMLElement;
//         this.updateNav();
//     }

//     private updateNav(): void {
//         const sessionKey: string | null = sessionStorage.getItem("sessionKey");
//         if (sessionKey) {
//             const sessionData: SessionData = JSON.parse(sessionKey) as SessionData;
//             this.container.innerHTML = `
//                 <ul class="links">
//                     <li class="link"><a href="/">Home</a></li>
//                     <li class="link"><a href="#">Over Ons</a></li>
//                     <li class="link"><a href="#">Hoe het werkt</a></li>
//                     <li class="link"><a href="#">ingelogd?</a></li>
//                 </ul>
//                 <div class="userActions">
//                     <h5 class="userName">${sessionData.userData.username}</h5>
//                     <button id="logoutButton" class="button secundary">Uitloggen</button>
//                 </div>`;
//             this.attachLogoutListener();
//         }
//         else {
//             this.container.innerHTML = `
//                 <ul class="links">
//                     <li class="link"><a href="/">Home</a></li>
//                     <li class="link"><a href="#">Over Ons</a></li>
//                     <li class="link"><a href="#">Hoe het werkt</a></li>
//                 </ul>
//                 <div class="button-group">
//                     <a href="login.html" class="button secundary">Inloggen</a>
//                     <a href="register.html" class="button primary">Registreren</a>
//                 </div>`;
//         }
//     }

//     private attachLogoutListener(): void {
//         const logoutButton: HTMLButtonElement = document.getElementById("logoutButton") as HTMLButtonElement;
//         logoutButton.addEventListener("click", () => {
//             sessionStorage.clear();
//             window.location.href = "login.html";
//         });
//     }
// }
