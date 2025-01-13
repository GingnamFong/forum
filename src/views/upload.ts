import { api, utils } from "@hboictcloud/api";

try {
    document.getElementById("submit")?.addEventListener("click", async () => {
        console.log("KLIK");

        const data = await utils.getDataUrl(document.getElementById("#fileUpload"));
        const uploadResponse = await api.uploadFile("test.png", data.url);

        console.log(data, uploadResponse);
    });
}
catch (reason) {
    console.log(reason);
}
