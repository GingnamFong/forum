// import { Banner } from "../models/Banner";

// export class BannerController {
//     private _banners: Banner[];
//     private _view: HTMLElement;
//     private _currentSlideIndex: number = 0;
//     private _intervalId: NodeJS.Timeout | null = null;

//     public constructor(view: HTMLElement) {
//         this._view = view;
//         this._banners = this.loadBanners();
//     }

//     public render(): void {
//         this._view.querySelector("#banner-button-stop")?.addEventListener("click", () => this.stopSlide());
//         this._view.querySelector("#banner-button-start")?.addEventListener("click", () => this.startSlide());
//         this.showBanner();
//         this.startSlide();
//     }

//     private showBanner(): void {
//         if (this._banners.length !== 0) {
//             const banner: Banner = this._banners[this._currentSlideIndex];

//             const bannerSlide: HTMLElement = document.createElement("article");
//             bannerSlide.classList.add("banner");
//             const bannerTitle: HTMLElement = document.createElement("h1");
//             bannerTitle.innerText = banner.getTitle();
//             bannerSlide.appendChild(bannerTitle);
//             bannerSlide.style.backgroundImage = `url('${banner.getImageUrl()}')`;
//             bannerSlide.style.height = "200px";

//             this._view.replaceChild(bannerSlide, this._view.firstChild as Node);
//         }
//     }

//     private startSlide(): void {
//         this.stopSlide();
//         this._intervalId = setInterval(
//             () => this.moveToSlide((this._currentSlideIndex + 1) % this._banners.length), 2000
//         );
//     }

//     private stopSlide(): void {
//         if (this._intervalId !== null) {
//             clearInterval(this._intervalId);
//             this._intervalId = null;
//         }
//     }

//     public moveToSlide(position: number): void {
//         if (position < 0 || position >= this._banners.length) {
//             this._currentSlideIndex = 0;
//         }
//         else {
//             this._currentSlideIndex = position;
//         }
//         this.showBanner();
//     }

//     private loadBanners(): Banner[] {
//         return Banner.getAll();
//     }
// }
