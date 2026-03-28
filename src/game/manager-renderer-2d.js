import { RESOURCES_MANAGER } from "/src/main/manager-resources.js"
import { HEX_PROP_MANAGER} from "/src/main/manager-hexProp.js"
import { SETINGS_MANAGER } from "/src/main/manager-setings.js"
import { INPUT_MANAGER } from "/src/main/manager-input.js"
import { CHUNK_MANAGER } from "/src/game/manager-chunk.js"

import { COORD_FACTORY } from "/src/game/grid/coord-factory.js"
import { WORKER_MANAGER } from "/src/game/manager-worker.js"
import { CAMERA_MANAGER } from "/src/game/manager-camera.js"

export class Renderer2dManager {
    constructor () {}
    initialize(){
        this.frames_per_second = 0;
        this.frames_per_second_count = 0;
        this.last_sekond_time = performance.now();

        this.chunk_mesh_container = {};
        this.receivedChunksList = {};
        this.entitys = [];

        this.canvas_game = document.createElement("canvas");
        this.canvas_game.id = "canvas-game";
        document.getElementById("app").appendChild(this.canvas_game);

        this.canvas_offScreen = new OffscreenCanvas(window.innerWidth, window.innerHeight);
        this.canvas_offScreenShadow = new OffscreenCanvas(window.innerWidth, window.innerHeight);
        this.canvas_offScreenShadowTime = new OffscreenCanvas(window.innerWidth, window.innerHeight);
        
        this.ctx_game = this.canvas_game.getContext("2d");
        this.ctx_offScreen = this.canvas_offScreen.getContext("2d");
        this.ctx_offScreenShadow = this.canvas_offScreenShadow.getContext("2d");
        this.ctx_offScreenShadowTime = this.canvas_offScreenShadowTime.getContext("2d");

        this.resize_all_canvas();
        this.update_view_distance();
    }
    close(){
        this.frames_per_second = null;
        this.frames_per_second_count = null
        this.last_sekond_time = null;

        this.chunk_mesh_container = null;
        this.receivedChunksList = null;
        this.entitys = null;

        this.canvas_game.remove()

        this.canvas_offScreen.remove();
        this.canvas_offScreenShadow.remove();
        this.canvas_offScreenShadowTime.remove();
        
        this.ctx_game = null;
        this.ctx_offScreen = null;
        this.ctx_offScreenShadow = null;
        this.ctx_offScreenShadowTime = null;
    }
    get_screenshot = () => this.canvas_game.toDataURL("image/png");
    clear(ctx, canvas){
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    update(){
        if (INPUT_MANAGER.is_window_resized()){
            console.log('this.chunkWidth :>> ', this.chunkWidth);
            this.resize_all_canvas();
            this.update_view_distance();
        }
        const currentTime = performance.now();
        if (currentTime - this.last_sekond_time >= 1000) {
            this.frames_per_second = this.frames_per_second_count
            this.frames_per_second_count = 0;
            this.last_sekond_time = currentTime;
        }
    }
    draw(){
        this.frames_per_second_count++;

        // draw
        const ctxGame = this.ctx_game;
        const ctxOffScreen = this.ctx_offScreen;
        const ctxOffScreenShadow = this.ctx_offScreenShadow;
        const ctxOffScreenShadowTime = this.ctx_offScreenShadowTime;

        this.clear(ctxGame, this.canvas_game);
        this.clear(ctxOffScreen, this.canvas_game);
        this.clear(ctxOffScreenShadow, this.canvas_game);
        this.clear(ctxOffScreenShadowTime, this.canvas_game);

        const minChunkX = CHUNK_MANAGER.minChunk.x;
        const minChunkY = CHUNK_MANAGER.minChunk.y;
        const camera_scale = CAMERA_MANAGER.scale;
        const leftCornerLocalCoord = COORD_FACTORY.create_chunk(minChunkX, minChunkY).toGlobal().toLocal();
        const x = leftCornerLocalCoord.x - camera_scale * HEX_PROP_MANAGER.hex_ratio / 2;
        const y = leftCornerLocalCoord.y - camera_scale / 2;

        // 0 Layer
        const chunkMeshes = CHUNK_MANAGER.chunk_mesh_container;
        for (const name in chunkMeshes) {
            const mesh = chunkMeshes[name];
            const xPos = x + (mesh.x - minChunkX) * this.xMultiplier;
            const yPos = y + (mesh.y - minChunkY) * this.yMultiplier;
            ctxOffScreen.drawImage(
                mesh.canvas0,
                xPos,
                yPos,
                this.chunkWidth,
                this.chunkHeight
            );
        }
        // Swadow Layer
        for (const name in chunkMeshes) {
            const mesh = chunkMeshes[name];
            const xPos = x + (mesh.x - minChunkX) * this.xMultiplier;
            const yPos = y + (mesh.y - minChunkY) * this.yMultiplier;
            ctxOffScreenShadowTime.drawImage(
                mesh.canvasShadow,
                xPos,
                yPos,
                this.chunkWidthShadow,
                this.chunkHeightShadow
            );
        }
        ctxOffScreenShadow.drawImage(this.canvas_offScreenShadowTime, 0, 0, window.innerWidth, window.innerHeight);
        ctxOffScreen.drawImage(this.canvas_offScreenShadow, 0, 0, window.innerWidth, window.innerHeight);
        // 1 Layer
        for (const name in chunkMeshes) {
            const mesh = chunkMeshes[name];
            const xPos = x + (mesh.x - minChunkX) * this.xMultiplier;
            const yPos = y + (mesh.y - minChunkY) * this.yMultiplier;
            
            ctxOffScreen.drawImage(
                mesh.canvas1,
                xPos,
                yPos,
                this.chunkWidth,
                this.chunkHeight
            );
        }
        // HERO
        // for (let i = 0, len = this.entitys.length; i < len; i++) {
        //     const entity = this.entitys[i]
        //     const coord = entity.coord.toLocal()
        //     if (entity.type = "hero") {
        //         this.drawHexTexture (
        //             ctxOffScreen,
        //             coord.x,
        //             coord.y,
        //             "red_0",
        //             3
        //         )
        //     }
        // }

        ctxGame.drawImage(this.canvas_offScreen, 0, 0, window.innerWidth, window.innerHeight);
    }
    drawHexTexture (ctx, centerCoordX, centerCoordY, imageName, scale) {
        if (!imageName) return;
        const image = RESOURCES_MANAGER.getImage(imageName);
        if (!image) return;
        ctx.drawImage(
            image,
            centerCoordX - this.hex_width_px * scale/2,
            centerCoordY - this.hex_height_px * scale/2,
            this.hex_width_px * scale,
            this.hex_height_px * scale
        )
    }
    update_view_distance(){
        // scaleConstant
        const camera_scale = CAMERA_MANAGER.scale;
        this.chunkWidth = HEX_PROP_MANAGER.chunk_width_px * camera_scale / HEX_PROP_MANAGER.hex_height_px;
        this.chunkHeight = HEX_PROP_MANAGER.chunk_height_px * camera_scale / HEX_PROP_MANAGER.hex_height_px;
        this.chunkWidthShadow = (HEX_PROP_MANAGER.chunk_width_px + HEX_PROP_MANAGER.hex_width_px) * camera_scale / HEX_PROP_MANAGER.hex_height_px;
        this.chunkHeightShadow = (HEX_PROP_MANAGER.chunk_height_px + HEX_PROP_MANAGER.hex_height_px) * camera_scale / HEX_PROP_MANAGER.hex_height_px;
        const chunk_depth = HEX_PROP_MANAGER.chunk_depth;
        this.xMultiplier = HEX_PROP_MANAGER.hex_width_px * chunk_depth * camera_scale / HEX_PROP_MANAGER.hex_height_px;
        this.yMultiplier = HEX_PROP_MANAGER.hex_height_px * chunk_depth * 0.75 * camera_scale / HEX_PROP_MANAGER.hex_height_px;

        this.hex_width_px = HEX_PROP_MANAGER.hex_width_px * camera_scale / HEX_PROP_MANAGER.hex_height_px;
        this.hex_height_px = HEX_PROP_MANAGER.hex_height_px * camera_scale / HEX_PROP_MANAGER.hex_height_px;
    }
    resize_all_canvas(){
        this.canvas_game.width = window.innerWidth;
        this.canvas_game.height = window.innerHeight;
        this.canvas_offScreen.width = window.innerWidth;
        this.canvas_offScreen.height = window.innerHeight;
        this.canvas_offScreenShadow.width = window.innerWidth;
        this.canvas_offScreenShadow.height = window.innerHeight;
        this.canvas_offScreenShadowTime.width = window.innerWidth;
        this.canvas_offScreenShadowTime.height = window.innerHeight;
        
        this.ctx_game.imageSmoothingEnabled = false;
        this.ctx_offScreen.imageSmoothingEnabled = false;
        this.ctx_offScreenShadow.imageSmoothingEnabled = false;
        this.ctx_offScreenShadowTime.imageSmoothingEnabled = false;

        this.ctx_offScreenShadow.globalAlpha = 0.6;
    }
}