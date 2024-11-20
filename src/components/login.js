import { api, url } from '@hboictcloud/api';

function handleCredentialResponse(response) {
    // Decode the JWT token
    const jwtToken = response.credential;

    // Parse the user information from the JWT token
    const user = parseJwt(jwtToken);

    console.log("Login Success: currentUser:", user);
    // alert(`Logged in successfully! Welcome, ${user.name}`);

    // url.redirect("../../wwwroot/index.html");
}

function parseJwt(token) {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
        atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
    );

    return JSON.parse(jsonPayload);
}

window.onload = function () {
    google.accounts.id.initialize({
        client_id: "17993556773-ft9qbb11icuimrtbs4jiv6mqqv0ugnjc.apps.googleusercontent.com",
        callback: handleCredentialResponse,
    });

    google.accounts.id.renderButton(
        document.querySelector('.g_id_signin'), // Container for the button
        { theme: 'outline', size: 'large' } 
    );

    google.accounts.id.prompt();
};
