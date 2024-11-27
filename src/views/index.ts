import "../hicConfig";
import { Nav } from "../models/Nav";
// import { BannerController } from "../controllers[vw-later]/BannerController";

console.log("Welkom bij Code Exchange!");

function app(): void {
    new Nav("nav");
}

app();
