import { GoogleLogin } from "react-google-login";

const clientId = "17993556773-ft9qbb11icuimrtbs4jiv6mqqv0ugnjc.apps.googleusercontent.com";

function login() {
  return (
    <div id="signInButton">
      <GoogleLogin
        clientId={clientId}
        buttonText="Login"
        onSuccess={onSuccess}
        onFailure={onFailure}
        cookiePolicy={"single_host_origin"}
        isSignedIn={true}
      />
    </div>
  );
}
