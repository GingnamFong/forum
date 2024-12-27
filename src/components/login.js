async function handleCredentialResponse(response) {
    console.log("Google Login Response:", response);

    const jwtToken = response.credential;

    if (!jwtToken) {
        console.error("JWT Token is missing");
        alert("Failed to authenticate. Please try again.");
        return;
    }

    const user = parseJwt(jwtToken);
    console.log("Parsed User Data:", user);

    if (user && user.email) {
        alert(`Logged in successfully! Welcome, ${user.name || user.email}`);

        try {
            const exists = await checkIfUserExists(user.email);
            console.log("User exists:", exists); // Log the result of checking if the user exists
            if (exists) {
                // If the user exists, log them in and redirect
                console.log("Logging in user and redirecting...");
                localStorage.setItem("currentUser", JSON.stringify(user)); // Save user info
                window.location.href = "vragen.html"; // Redirect to home or dashboard
            }
            else {
                // If the user doesn't exist, register them
                console.log("User doesn't exist, starting registration...");
                await registerNewUser(user);
                localStorage.setItem("currentUser", JSON.stringify(user)); // Save user info
                window.location.href = "register.html"; // Redirect to home or dashboard
            }
        }
        catch (error) {
            console.error("Error during user check or registration:", error);
            alert("An error occurred. Please try again.");
        }
    }
    else {
        alert("Failed to parse user data.");
    }
}

async function checkIfUserExists(email) {
    try {
        const response = await fetch("@hboictcloud/api/users/exists", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
        });

        if (!response.ok) {
            throw new Error("Network response was not ok");
        }

        const data = await response.json();
        return data.exists;
    }
    catch (error) {
        console.error("Error checking if user exists:", error);
        return false;
    }
}

function parseJwt(token) {
    try {
        const base64Url = token.split(".")[1];
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split("")
                .map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
                .join("")
        );
        return JSON.parse(jsonPayload);
    }
    catch (error) {
        console.error("Error parsing JWT:", error);
        return null;
    }
}

// Function to register the new user
async function registerNewUser(user) {
    try {
        const response = await fetch("@hboictcloud/api/register", { // Ensure the correct endpoint is used
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                firstName: user.given_name,
                lastName: user.family_name,
                email: user.email,
                username: user.email.split("@")[0], // Use email prefix as username
                password: "", // No password needed for Google login
            }),
        });

        if (!response.ok) {
            throw new Error("Network response was not ok");
        }

        const data = await response.json();

        if (data.success) {
            alert("Registration successful! Redirecting to your homepage.");
            // Save the user in localStorage and redirect to the homepage
            localStorage.setItem("currentUser", JSON.stringify(user));
            window.location.href = "index.html"; // Redirect to home or dashboard
        }
        else {
            console.error("Error registering user:", data.message);
            alert("Failed to register user. Please try again.");
        }
    }
    catch (error) {
        console.error("Error registering user:", error);
        alert("An error occurred. Please try again.");
    }
}

window.onload = function () {
    google.accounts.id.initialize({
        client_id: "17993556773-ft9qbb11icuimrtbs4jiv6mqqv0ugnjc.apps.googleusercontent.com",
        callback: handleCredentialResponse,
    });

    google.accounts.id.renderButton(
        document.querySelector(".g_id_signin"), // Container for the button
        { theme: "outline", size: "large" }
    );

    google.accounts.id.prompt();
};
