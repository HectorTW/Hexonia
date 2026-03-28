import { RESOURCES_MANAGER } from "/src/main/manager-resources.js"
import { HEX_PROP_MANAGER } from "/src/main/manager-hexProp.js"
import { BLOCK_ID_MANAGER } from "/src/main/manager-id-block.js"
import { TEXTURE_ATLAS_MANAGER } from "/src/main/manager-texture-atlas.js"

export class ChunkMesh2d {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        const { 
            chunk_width_px, 
            chunk_height_px,
            hex_width_px,
            hex_height_px
        } = HEX_PROP_MANAGER;

        this.canvas0 = new OffscreenCanvas(chunk_width_px, chunk_height_px);
        this.canvas1 = new OffscreenCanvas(chunk_width_px, chunk_height_px);
        this.canvasShadow = new OffscreenCanvas(chunk_width_px + hex_width_px, chunk_height_px + hex_height_px);

        this.ctx0 = this.canvas0.getContext("2d");
        this.ctx1 = this.canvas1.getContext("2d");
        this.ctxShadow = this.canvasShadow.getContext("2d");

        this.ctx0.imageSmoothingEnabled = false;
        this.ctx1.imageSmoothingEnabled = false;
        this.ctxShadow.imageSmoothingEnabled = false;
    }
    draw_mesh(chunck_data) {
        if (!chunck_data) return
        const { ctx0, ctx1, ctxShadow } = this;
        const { 
            chunk_width_px, 
            chunk_height_px,
            chunk_depth,
            hex_texture_corners_coord_in_chunk_px,
            hex_width_px,
            hex_height_px
        } = HEX_PROP_MANAGER;

        ctx0.clearRect(0, 0, chunk_width_px, chunk_height_px);
        ctx1.clearRect(0, 0, chunk_width_px, chunk_height_px);
        ctxShadow.clearRect(0, 0, chunk_width_px + hex_width_px, chunk_height_px + hex_height_px);

        const count = chunk_depth * chunk_depth;
        const doubleHexWidth = 2 * hex_width_px;
        const doubleHexHeight = 2 * hex_height_px;
        
        for (let i = 0; i < count; i++) {
            const dataIndex = 4 * i;
            const id0 = chunck_data[dataIndex];
            const id1 = chunck_data[dataIndex + 2];
            const { x, y } = hex_texture_corners_coord_in_chunk_px[i];
            if (id1) {
                ctx1.drawImage(BLOCK_ID_MANAGER.get_2d_texture_bitmap(id1, 1, chunck_data[dataIndex + 3]), x, y)
                // this.drawHexTexture(ctxShadow, x1, y1, "hex_shadow", doubleHexWidth, doubleHexHeight );
            } else if (id0){
                ctx0.drawImage(BLOCK_ID_MANAGER.get_2d_texture_bitmap(id0, 0, chunck_data[dataIndex + 1]), x, y);
            }
        }
    }
}