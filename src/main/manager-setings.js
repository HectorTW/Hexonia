class Settings {
    constructor() {
        this["render-distance"] = 8;
        this["render-threshold"] = 2;
        this["rendering-mode"] = "2d";
    }

    initialize() {
        console.group("%cSETINGS_MANAGER :>> initialize", "background-color: green; font-weight: bold");
        console.groupEnd();
    };

}

export const SETINGS_MANAGER = new Settings();