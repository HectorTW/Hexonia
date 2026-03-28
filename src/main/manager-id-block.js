import { TEXTURE_ATLAS_MANAGER } from "/src/main/manager-texture-atlas.js"
import { RESOURCES_MANAGER } from "/src/main/manager-resources.js"

class BlockIDManager {
    constructor() {
        this.isWorker = false;
        this.id_to_name = [];
        this.name_to_id = {};

        this.data = [];
    }
    initialize(isWorker){
        console.group("%cBLOCK_ID_MANAGER :>> initialize", "background-color: green; font-weight: bold");

        this.isWorker = isWorker;

        const resources_block_container = RESOURCES_MANAGER.get_all_items("blocks");
        const sorted_blocks_names = Object.keys(resources_block_container).sort();
        let index = 1;
        sorted_blocks_names.forEach((key) => {
            const resources_block_data = resources_block_container[key];
            const block_data = {};
            if (!this.isWorker){
                if (resources_block_data.texture){
                    // gl
                    block_data.texture = TEXTURE_ATLAS_MANAGER.get_texture_coords(resources_block_data.texture);
                    block_data.get_texture = function (layer, block_meta) {
                        return this.texture
                    };
                    
                    // 2d
                    block_data.bitmap = TEXTURE_ATLAS_MANAGER.get_texture_bitmap(resources_block_data.texture);
                    block_data.get_bitmap = function (layer, block_meta) {
                        return this.bitmap
                    };
                }
                if (resources_block_data.layers_textures){
                    // gl
                    block_data.textures = resources_block_data.layers_textures.map(
                        (value) => TEXTURE_ATLAS_MANAGER.get_texture_coords(value)
                    )
                    block_data.get_texture = function (layer, block_meta) {
                        return this.textures[layer]
                    };

                    // 2d
                    block_data.bitmaps = resources_block_data.layers_textures.map(
                        (value) => TEXTURE_ATLAS_MANAGER.get_texture_bitmap(value)
                    )
                    block_data.get_bitmap = function (layer, block_meta) {
                        return this.bitmaps[layer]
                    };
                }
                if (resources_block_data.meta_textures){
                    // gl
                    block_data.textures = resources_block_data.meta_textures.map(
                        (value) => TEXTURE_ATLAS_MANAGER.get_texture_coords(value)
                    )
                    block_data.get_texture = function (layer, block_meta) {
                        return this.textures[block_meta]
                    };

                    // 2d
                    block_data.bitmaps = resources_block_data.meta_textures.map(
                        (value) => {
                            TEXTURE_ATLAS_MANAGER.get_texture_bitmap(value)
                        }
                    )
                    block_data.get_bitmap = function (layer, block_meta) {
                        return this.bitmaps[block_meta]
                    };
                }
            }
            if (resources_block_data.inventory){
                block_data.inventory = resources_block_data.inventory;
            }
            this.name_to_id[key] = index;
            this.id_to_name[index] = key;
            this.data[index] = block_data;
            index++;
        });
        console.log("BLOCK_ID_MANAGER :>>", Object.keys(this.id_to_name).length, "blocks id amount");
        console.log("BLOCK_ID_MANAGER :>>", this);
        console.groupEnd();
    }
    get_gl_texture_coords = (block_id, layer, block_meta) => 
        this.data[block_id].get_texture(layer, block_meta);

    get_2d_texture_bitmap = (block_id, layer, block_meta) => 
        this.data[block_id].get_bitmap(layer, block_meta);

    get_inventory = (block_id) => this.data[block_id].inventory;

    get_id = (block_name) => this.name_to_id[block_name];

    get_name = (block_id) => this.id_to_name[block_id];
    
}
class BlockData{
    constructor() {
        
    }
}

export const BLOCK_ID_MANAGER = new BlockIDManager()

