import { RESOURCES_MANAGER } from "/src/main/manager-resources.js"

class IDManager {
    constructor() {
        this.id_to_name = {};
        this.name_to_id = {};

        this.data = [];
    }
    initialize(){
        console.group("%cIDManager :>> initialize", "background-color: green; font-weight: bold");
        const resources_block_container = RESOURCES_MANAGER.block_container;
        const resources_item_container = RESOURCES_MANAGER.item_container;

        // Создаём id_to_name and name_to_id
        // Заполняем data
        // Заменяем имя текстуры на координаты текстуры в атласе
        const sorted_blocks_names = Object.keys(resources_block_container).sort();
        const sorted_items_names = Object.keys(resources_item_container).sort();
        const length = items_names.length + sorted_blocks_names.length

        for (let index = 0; index < sorted_blocks_names.length; index++) {
            const key = sorted_blocks_names[index];
            this.name_to_id[key] = index;
            this.id_to_name[index] = key;
            this.data[index] = block_container[key];
        }
        
        for (let index = sorted_blocks_names.length; index < length; index++) {
            const key = sorted_items_names[index];
            this.id_to_name[index] = key;
            this.name_to_id[key] = index;
            this.data[index] = resources_item_container[key];
        }

        // Создаём id для текстур
        const textures = RESOURCES_MANAGER.get_hexagon_texture_container();
        const textures_names = Object.keys(textures).sort();
        for (let index = 0; index < textures_names.length; index++) {
            const texture_name = textures_names[index];
            const image = textures[texture_name];
            this.texture_name_to_id[texture_name] = index;
            this.texture_ [texture_name] = image;
        }

        console.log("%cIDManager :>>", "color: green", Object.keys(this.id_to_name).length, "block and item id amount");
        console.log("%cIDManager :>>", "color: green", this);
        console.groupEnd();
    }
    get_block_id(block_name){
        return this.block_name_to_id[block_name];
    }
    get_block_name(block_id){
        return this.block_id_to_name[block_id];
    }
    get_item_id(item_name){
        return this.item_name_to_id[item_name];
    }
    get_item_name(item_id){
        return this.item_id_to_name[item_id];
    }
}

export const ID_MANAGER = new IDManager()

