import { HEX_PROP_MANAGER } from "/src/main/manager-hexProp.js"
import { RENDERER_MANAGER } from "/src/game/manager-renderer.js"

import { CAMERA_MANAGER } from "/src/game/manager-camera.js"
import { LayerMeshGL } from "/src/game/gl-LayerMesh.js"

export class ChunkMeshGL {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.layers = {
            layer_0: new LayerMeshGL(0),
            layer_1: new LayerMeshGL(1),
        };
    }
    draw_mesh(chunck_data) {
        if (!chunck_data) return
        this.layers.layer_0.draw_mesh(chunck_data);
        this.layers.layer_1.draw_mesh(chunck_data);
    }
    get_chunk_matrix() {
        const scale = CAMERA_MANAGER.scale;
        const coord = CAMERA_MANAGER.center_global_coord;
        const chunk_depth = HEX_PROP_MANAGER.chunk_depth

        const tx = HEX_PROP_MANAGER.hex_global_width * (this.x * chunk_depth) - coord.x;
        const ty = this.y * (chunk_depth * 0.75) - coord.y;
        
        const canvas = RENDERER_MANAGER.canvas;
        const width = canvas.width;
        const height = canvas.height;
        
        const scale_x = (2 * scale) / width;
        const scale_y = (2 * scale) / height;
        
        return [
            scale_x, 0, 0,
            0, -scale_y, 0,
            tx * scale_x, -ty * scale_y, 1
        ];
    }
}
