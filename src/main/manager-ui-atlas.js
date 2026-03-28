import { RESOURCES_MANAGER } from "/src/main/manager-resources.js"
import { HEX_PROP_MANAGER } from "/src/main/manager-hexProp.js"

class TextureAtlasManager {
    constructor() {
    }
    async initialize(){
        const backgrounds_tiles_canvas = new OffscreenCanvas(384, 496);
        const backgrounds_tiles_ctx = backgrounds_tiles_canvas.getContext("2d");
        backgrounds_tiles_ctx.drawImage(RESOURCES_MANAGER.get_item())



    }

    async saveBitMap(position) {
        const tile_width = HEX_PROP_MANAGER.hex_width_px;
        const tile_height = HEX_PROP_MANAGER.hex_height_px;
        const [x, y] = this.tile_id_to_canvas_coords[position];
        return createImageBitmap(this.canvas, x, y, tile_width, tile_height);
    }

    get_texture_coords = (texture_name) => this.texture_name_to_atlas_coord[texture_name];
    get_texture_bitmap = (texture_name) => this.texture_name_to_bitmap[texture_name];
    get_atlas_texture = () => this.atlas_texture;
}

export const TEXTURE_ATLAS_MANAGER = new TextureAtlasManager();
