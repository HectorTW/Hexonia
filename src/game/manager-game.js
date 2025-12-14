import { INPUT_MANAGER } from "/src/main/manager-input.js"
import { UI_MANAGER } from "/src/main/manager-ui.js"

import { SELECTION_DRAWER_MANAGER } from "/src/game/manager-selection-drawer.js"
import { TEXTURE_ATLAS_MANAGER } from "/src/game/manager-texture-atlas.js"
import { RENDERER_MANAGER } from "/src/game/manager-renderer.js"
import { ACTIONS_MANAGER } from "/src/game/manager-actions.js"
import { CAMERA_MANAGER } from "/src/game/manager-camera.js"
import { WORKER_MANAGER } from "/src/game/manager-worker.js"
import { CHUNK_MANAGER } from "/src/game/manager-chunk.js"
import { HUD_MANAGER } from "/src/game/manager-hud.js"

class GameManager {
    constructor() {
        this.isActive = false;
    }
    async initialize(save_name){
        console.log('GAME :>> initialize');
        await WORKER_MANAGER.initialize(save_name);
        ACTIONS_MANAGER.initialize();
        CAMERA_MANAGER.initialize();
        RENDERER_MANAGER.initialize();
        TEXTURE_ATLAS_MANAGER.initialize_atlas_texture(RENDERER_MANAGER.get_gl_context());
        SELECTION_DRAWER_MANAGER.initialize();
        CHUNK_MANAGER.initialize();
        HUD_MANAGER.initialize();

        INPUT_MANAGER.set_prevent_default(true);
        INPUT_MANAGER.update();
        UI_MANAGER.closeUi();
        this.isActive = true;
        this.draw();
    }

    async close(){
        this.isActive = false;

        ACTIONS_MANAGER.close();
        CAMERA_MANAGER.close();
        HUD_MANAGER.close();

        const preview_screenshot = DRAWER_MANAGER.get_screenshot();
        await WORKER_MANAGER.postMessageAndWait(
            "save_and_quit",
            {"preview_screenshot": preview_screenshot},
            "save_and_quit_done"
        )
        INPUT_MANAGER.set_prevent_default(false);
        UI_MANAGER.openUi("menu_start");
    }

    update(){
        if (!this.isActive) return
        SELECTION_DRAWER_MANAGER.update();
        RENDERER_MANAGER.update();
        ACTIONS_MANAGER.update();
        CAMERA_MANAGER.update();
        CHUNK_MANAGER.update();
        HUD_MANAGER.update();
    }

    draw = () => {
        if (!this.isActive) return;
        SELECTION_DRAWER_MANAGER.draw();
        RENDERER_MANAGER.draw();
        HUD_MANAGER.draw();
        
        setTimeout(this.draw,0)
    }


}

export const GAME_MANAGER = new GameManager();