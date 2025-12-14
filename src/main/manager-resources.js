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
        this.containers = {}
    }
    async initialize(initialize_setings) {
        console.group("%cResources :>> initialize", "background-color: green; font-weight: bold");

        const registers_register = await this.load_file("res/registers/registers_registr.json", "json")
        for (const register_name in registers_register){
            if (!initialize_setings[register_name]) continue
            const files_register = registers_register[register_name]
            await this.initialize_container(
                register_name,
                files_register[1],
                files_register[0],
            );
        }

        if (initialize_setings.HUDs){
            this.containers["HUDs"] = {
                HudDebug,
                HudNotEnoughItems,
                HudPlayerInventory,
                HudPlayerToolbar
            }
        }

        if (initialize_setings.UIs){
            this.containers["UIs"] = {
                UiEscape,
                UiOptions,
                UiSinglePlayer,
                UiStart,
            }
        }

        // time
        if (initialize_setings.inventorys){
            const container = this.containers["inventorys"];
            for (const key in container) {
                const inventory_array = container[key];
                const result = [];
                for (let cell_type_index = 0; cell_type_index < inventory_array.length; cell_type_index++) {
                    const cell_type_element = inventory_array[cell_type_index];
                    for (let cell_index = 0; cell_index < cell_type_element.count; cell_index++) {
                        result.push(cell_type_element["type"]);
                    }
                }
                container[key] = result;
            }
        }
        // time

        console.log('this :>> ', this);
        console.groupEnd();
    };

    async initialize_container(container_name, register_file_path, files_type){
        const file_paths_obj = await this.load_file(register_file_path, "json");
        const container = await this.load_files(file_paths_obj, files_type);
        this.containers[container_name] = container;
        const number_of_elements = Object.keys(container).length;
        console.log("%cResources :>>", "color: green", number_of_elements, "items of ", container_name, " load done");
    }

    async load_file(file_path, type, key) {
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
        if (type !== "image"){
            for (const key in file_paths) {
                loaded_files[key] = await this.load_file(file_paths[key], type, key);
            }
        } else {
            for (const key in file_paths) {
                const image = new Image();
                image.src = file_paths[key];
        
                await new Promise((resolve, reject) => {
                    image.onload = resolve;
                    image.onerror = reject;
                });

                loaded_files[key] = image;
            }
        }
        return loaded_files;
    }

    get_item = (container_name, item_name) => this.containers[container_name][item_name];
    get_all_items = (container_name) => this.containers[container_name];
}

export const RESOURCES_MANAGER = new Resources();