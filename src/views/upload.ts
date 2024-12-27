import { api, utils } from "@hboictcloud/api";

try {
    document.getElementById("submit")?.addEventListener("click", () => {
        console.log("KLIK");
    });

    const data = await utils.getDataUrl(document.getElementById("#fileUpload"));
    const uploadResponse = await api.uploadFile("test.png", data.url);

    console.log(data, uploadResponse);

    const check = await api.fileExists("test.png");
    console.log(check);
}
catch (reason) {
    console.log(reason);
}
