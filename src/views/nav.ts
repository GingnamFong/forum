fetch("nav.html")
    .then(response => response.text())
    .then(data => {
        const navElement: HTMLElement | null = document.getElementById("nav");
        if (navElement) {
            navElement.innerHTML = data;
            // Now that the nav is loaded, attach event listeners to the burger menu
            const burger: HTMLElement | null = document.querySelector(".burger");
            const nav: HTMLElement | null = document.querySelector(".nav-links");
            if (burger) {
                burger.addEventListener("click", () => {
                    if (nav) {
                        nav.classList.toggle("nav-active");
                    }
                    // Animation for the burger icon
                    burger.classList.toggle("toggle");
                });
            }
            else {
                console.error("Element with class 'burger' not found.");
            }
        }
        else {
            console.error("Element with id 'nav' not found.");
        }
    })
    .catch((error: unknown) => {
        if (error instanceof Error) {
            console.error("Error fetching nav.html:", error.message);
        }
        else {
            console.error("Unexpected error:", error);
        }
    });
