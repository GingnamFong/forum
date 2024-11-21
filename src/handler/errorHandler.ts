export function errorHandler(errorLine: HTMLSpanElement, errorMessage: string, timeout: number = 3000): void {
    errorLine.innerHTML = errorMessage;
    errorLine.style.color = "#F6121E";

    setInterval(() => {
        errorLine.innerHTML = "";
    }, timeout);
}
