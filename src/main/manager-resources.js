import { HudDebug } from "/res/user-interface/hud/HudDebug.js"
import { HudNotEnoughItems } from "/res/user-interface/hud/HudNotEnoughItems.js"
import { HudPlayerInventory } from "/res/user-interface/hud/HudPlayerInventory.js"
import { HudPlayerToolbar } from "/res/user-interface/hud/HudPlayerToolbar.js"

import { UiEscape } from "/res/user-interface/ui/UiEscape.js"
import { UiOptions } from "/res/user-interface/ui/UiOptions.js"
import { UiSinglePlayer } from "/res/user-interface/ui/UiSinglePlayer.js"
import { UiStart } from "/res/user-interface/ui/UiStart.js"

class Resources {
    constructor() {
        this.control_setings = {};
        this.hexagon_texture_container = {};
        this.item_texture_container = {};
        this.extra_texture_container = {};
        this.block_container = {};
        this.item_container = {};

        this.hud_container = {
            HudDebug,
            HudNotEnoughItems,
            HudPlayerInventory,
            HudPlayerToolbar,
        };
        this.ui_container = {
            UiEscape,
            UiOptions,
            UiSinglePlayer,
            UiStart,
        };

        this.html_container = {};
    }

    async initialize(object) {
        console.group("%cResources :>> initialize", "background-color: green; font-weight: bold");
        if (object.control_setings){
            this.control_setings = await this.load_files(
                await this.load_file(
                    "res/registers/control_setings_registr.json",
                    "json"
                ),
                "json",
            );
            console.log("%cResources :>>", "color: green", Object.keys(this.control_setings).length, "control_setings load done" );
        }
        if (object.texture){
            this.hexagon_texture_container = await this.load_Images(
                await this.load_file(
                    "res/registers/hexagon_texture_registr.json",
                    "json"
                )
            );
            this.extra_texture_container = await this.load_Images(
                await this.load_file(
                    "res/registers/extra_texture_registr.json",
                    "json"
                )
            );
            this.item_texture_container = await this.load_Images(
                await this.load_file(
                    "res/registers/item_texture_registr.json",
                    "json"
                )
            );
            const number_of_hexagon_texture = Object.keys(this.hexagon_texture_container).length;
            const number_of_extra_texture = Object.keys(this.extra_texture_container).length;
            const number_of_item_texture = Object.keys(this.item_texture_container).length;
            const number_of_textures = number_of_hexagon_texture + number_of_extra_texture + number_of_item_texture;

            console.log("%cResources :>>", "color: green", number_of_textures, "image load done");
        }
        if (object.html){
            this.html_container = await this.load_files(
                await this.load_file(
                    "res/registers/html_registr.json",
                    "json"
                ),
                "text",
            );
            console.log("%cResources :>>", "color: green", Object.keys(this.html_container).length, "html load done");
        }
        if (object.block){
            this.block_container = await this.load_files(
                await this.load_file(
                    "res/registers/blocks_registr.json",
                    "json"
                ),
                "json",
            );
            for (const key in this.block_container) {
                const pack_name = this.block_container[key].pack
                this.block_container[pack_name + ":" + key] = this.block_container[key]
                delete this.block_container[key]
            }
            console.log("%cResources :>>", "color: green", Object.keys(this.block_container).length, "block_container load done");
        }
        if (object.item){
            this.item_container = await this.load_files(
                await this.load_file(
                    "res/registers/items_registr.json",
                    "json"
                ),
                "json",
            );
            for (const key in this.item_container) {
                const pack_name = this.item_container[key].pack
                this.item_container[pack_name + ":" + key] = this.item_container[key]
                delete this.item_container[key]
            }
            console.log("%cResources :>>", "color: green", Object.keys(this.item_container).length, "item_container load done");
        }
        if (object.inventorys){
            this.inventorys_container = await this.load_files(
                await this.load_file(
                    "res/registers/inventorys_registr.json",
                    "json"
                ),
                "json",
            );
            for (const key in this.inventorys_container) {
                const inventory_array = this.inventorys_container[key];
                const result = [];
                for (let cell_type_index = 0; cell_type_index < inventory_array.length; cell_type_index++) {
                    const cell_type_element = inventory_array[cell_type_index];
                    for (let index = 0; index < cell_type_element.count; index++) {
                        result.push(cell_type_element["type"]);
                    }
                }
                this.inventorys_container[key] = result;
            }
            console.log("%cResources :>>", "color: green", Object.keys(this.inventorys_container).length, "inventorys_container load done");


        }
        console.log('this :>> ', this);
        console.groupEnd();
    };

    async load_file(file_path, type, key) {
        if (type === "script") {
            const module = await import("/" + file_path);
            return module[key];
        }
            
        return fetch(file_path)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Ошибка сети: ' + response.statusText);
                }
                if (type === "json") return response.json();
                if (type === "text") return response.text();
            })
            .then(data => {
                if (type === "json") return data;
                if (type === "text") return data;
            })
            .catch(error => {
                console.error('Произошла ошибка при загрузке:', type, error);
            });
    };

    async load_files(file_paths, type) {
        const loaded_files = {};
        for (const key in file_paths) {
            loaded_files[key] = await this.load_file(file_paths[key], type, key);
        }
        return loaded_files;
    }

    async load_Images(image_paths) {
        const loaded_images = {};
        for (const key in image_paths) {
            const image = new Image();
            image.src = image_paths[key];
    
            await new Promise((resolve, reject) => {
                image.onload = resolve;
                image.onerror = reject;
            });

            loaded_images[key] = image;
        }
        return loaded_images;
    }

    get_hexagon_texture_container = () => this.hexagon_texture_container;

    get_block_data = (block_name) => this.block_container[block_name] || this.item_container[block_name];
    get_inventory = (type_name) => this.inventorys_container[type_name];
    get_HTML = (html_name) => this.html_container[html_name];
    get_HUD = (hud_name) => this.hud_container[hud_name];
    get_UI = (ui_name) => this.ui_container[ui_name];

    get_extra_texture = (texture_name) => this.extra_texture_container[texture_name];
    get_item_texture = (texture_name) => this.hexagon_texture_container[texture_name] || this.item_texture_container[texture_name];
    get_hex_texture = (texture_name) => this.hexagon_texture_container[texture_name] || this.hexagon_texture_container[texture_name + "_1"];
}

export const RESOURCES_MANAGER = new Resources();