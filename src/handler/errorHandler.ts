export function errorHandler(errorLine: HTMLSpanElement, errorMessage: string, timeout: number = 3000): void {
    errorLine.innerHTML = `<b>${errorMessage}</b>`;
    errorLine.style.color = "#ED4337";
    errorLine.style.marginTop = "3px";

    setInterval(() => {
        errorLine.innerHTML = "";
    }, timeout);
}
