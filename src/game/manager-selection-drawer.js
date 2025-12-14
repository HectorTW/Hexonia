import { HEX_PROP_MANAGER} from "/src/main/manager-hexProp.js"
import { INPUT_MANAGER } from "/src/main/manager-input.js"

import { ACTIONS_MANAGER } from "/src/game/manager-actions.js"
import { CAMERA_MANAGER } from "/src/game/manager-camera.js"

class SelectionDrawerManager {
    constructor () {}
    initialize(){
        const canvas = document.createElement("canvas");
        canvas.id = "canvas-selected";
        document.getElementById("app").appendChild(canvas);
        this.canvas = canvas;
        const ctx = canvas.getContext("2d");
        this.ctx = ctx;
        this.resize_all_canvas();
    }
    close(){
        this.canvas.remove()
        this.ctx = null;
    }
    update(){
        if (INPUT_MANAGER.is_window_resized()){
            this.resize_all_canvas();
        }
    }
    draw(){
        const ctx = this.ctx;
        const canvas = this.canvas;

        ctx.clearRect(0, 0, canvas.width, canvas.height)

        const scale_ratio_for_hex = CAMERA_MANAGER.scale / HEX_PROP_MANAGER.hex_texture_height;
        const frame_points = HEX_PROP_MANAGER.frame_point;
        const coord3 = ACTIONS_MANAGER.mouse_hex_coord.toGlobal().toLocal();

        ctx.beginPath();
        for (let i = 0; i < frame_points.length; i++) {
            const point = frame_points[i];
            ctx.lineTo(
                coord3.x + point[0] * scale_ratio_for_hex,
                coord3.y + point[1] * scale_ratio_for_hex
            );
        }
        ctx.closePath();
        ctx.stroke();
    }
    resize_all_canvas(){
        const ctx = this.ctx;
        const canvas = this.canvas;

        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        ctx.imageSmoothingEnabled = false;
        ctx.lineWidth = 5;
        ctx.strokeStyle = "Black";
    }
}

export const SELECTION_DRAWER_MANAGER = new SelectionDrawerManager();