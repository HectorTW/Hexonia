import { RESOURCES_MANAGER } from "/src/main/manager-resources.js"

class ItemID {
    constructor() {
        this.isWorker = false;
        this.id_to_name = [];
        this.name_to_id = {};
        this.data = [];

        this.base_max_count_stack = 64;
    }
    initialize(isWorker){
        console.group("%cITEM_ID_MANAGER :>> initialize", "background-color: green; font-weight: bold");

        this.isWorker = isWorker;

        const resources_block_container = RESOURCES_MANAGER.get_all_items("blocks");
        const resources_item_container = RESOURCES_MANAGER.get_all_items("items");
        const sorted_blocks_names = Object.keys(resources_block_container).sort();
        const sorted_items_names = Object.keys(resources_item_container).sort();


        // создаём предметы из блоков
        let index = 1;
        const for_all = (item_data, resources_data, key) => {
            if (resources_data.max_count_stack){
                item_data.max_count_stack = resources_data.max_count_stack;
            } else {
                item_data.max_count_stack = this.base_max_count_stack;
            }
            this.name_to_id[key] = index;
            this.id_to_name[index] = key;
            this.data[index] = item_data;
            index++;
        }

        sorted_blocks_names.forEach((key) => {
            const resources_data = resources_block_container[key];
            const item_data = {};
            item_data.type = "block"
            if (!this.isWorker) {
                if (resources_data.texture){
                    item_data.texture = RESOURCES_MANAGER.get_item("hexagon_frame_null_textures", resources_data.texture);
                } else if (resources_data.item_texture) {
                    item_data.texture = RESOURCES_MANAGER.get_item("hexagon_frame_full_textures", resources_data.item_texture);
                } else {
                    item_data.texture = RESOURCES_MANAGER.get_item("hexagon_extra_textures", "eror_hex");
                }
            }
            if (resources_data.item_default_meta){
                item_data.default_meta = resources_data.item_default_meta;
            } else {
                item_data.default_meta = null;
            }
            for_all(item_data, resources_data, key);
        });

        sorted_items_names.forEach((key) => {
            const resources_data = resources_item_container[key];
            const item_data = {};
            item_data.type = "item"
            if (!this.isWorker) {
                if (resources_data.texture){
                    item_data.texture = RESOURCES_MANAGER.get_item("item_textures", resources_data.texture);
                } else {
                    item_data.texture = RESOURCES_MANAGER.get_item("hexagon_extra_textures", "eror_hex");
                }
            }
            if (resources_data.default_meta){
                item_data.default_meta = resources_data.default_meta;
            } else {
                item_data.default_meta = null;
            }
            for_all(item_data, resources_data, key);
        });

        console.log("ITEM_ID_MANAGER :>>", Object.keys(this.id_to_name).length, "items id amount");
        console.log("ITEM_ID_MANAGER :>>", this);
        console.groupEnd();
    }
    get_max_count_stack = (item_id) => this.data[item_id].max_count_stack;
    get_default_meta = (item_id) => {
        this.data[item_id].default_meta &&
        JSON.parse(JSON.stringify(this.data[item_id].default_meta))
    };
    get_texture = (item_id) => this.data[item_id].texture;
    get_type = (item_id) => this.data[item_id].type;
    get_id(item_name){
        return this.name_to_id[item_name];
    }
    get_name(item_id){
        return this.id_to_name[item_id];
    }
}

export const ITEM_ID_MANAGER = new ItemID()

