import { RESOURCES_MANAGER } from "/src/main/manager-resources.js"
import { HEX_PROP_MANAGER } from "/src/main/manager-hexProp.js"

class TextureAtlasManager {
    constructor() {
        this.padding = 1;
        this.canvas = null;
        this.atlas_texture = null;
        this.texture_name_to_atlas_coord = {};
    }
    async initialize(){
        // Считаем количество текстур 
        const frame_full = RESOURCES_MANAGER.get_all_items("hexagon_frame_full_textures");
        const frame_null = RESOURCES_MANAGER.get_all_items("hexagon_frame_null_textures");
        const full_names = Object.keys(frame_full);
        const null_names = Object.keys(frame_null);
        const full_length = full_names.length;
        const null_length = null_names.length;
        const sorted_full = full_names.sort();
        const sorted_null = null_names.sort();

        const textures_amount = 2 * full_length + null_length;

        // Считаем параметры атласа
        const padding = this.padding;
        const tile_width = HEX_PROP_MANAGER.hex_texture_width;
        const tile_height = HEX_PROP_MANAGER.hex_texture_height;
        const atlas_tile_width = tile_width + padding * 2;
        const atlas_tile_height = tile_height + padding * 2;

        const textures_per_row = Math.ceil(Math.sqrt(textures_amount));
        const textures_per_col = Math.ceil(textures_amount / textures_per_row);
        const atlas_width = textures_per_row * atlas_tile_width;
        const atlas_height = textures_per_col * atlas_tile_height;

        // Заполняем tile_id_to_canvas_coords и tile_id_to_atlas_coords
        const tile_id_to_canvas_coords = [];
        const tile_id_to_atlas_coords = [];
        for (let index = 0; index < textures_amount; index++) {
            const row = Math.floor(index / textures_per_row);
            const col = index % textures_per_row;
            
            const x = col * atlas_tile_width + padding;
            const y = row * atlas_tile_height + padding;

            const u1 = x / atlas_width;
            const v1 = y / atlas_height;
            const u2 = (x + tile_width) / atlas_width;
            const v2 = (y + tile_height) / atlas_height;

            tile_id_to_canvas_coords[index] = [x, y];
            tile_id_to_atlas_coords[index] = [u1, v1, u2, v2];
        }

        // Создаём канвас для атласа
        this.canvas = document.createElement('canvas');
        this.canvas.width = atlas_width;
        this.canvas.height = atlas_height;
        const ctx = this.canvas.getContext('2d');
        ctx.fillStyle = "RGBA(0, 0, 0, 0)";
        ctx.imageSmoothingEnabled = false;
        ctx.fillRect(0, 0, atlas_width, atlas_height);

        // Размещаем текстуры в атласе
        const frame_0 = RESOURCES_MANAGER.get_item("hexagon_extra_textures", "frame_full_layer_0")
        const frame_1 = RESOURCES_MANAGER.get_item("hexagon_extra_textures", "frame_full_layer_1")

        // Размещаем текстуры в атласе
        const draw_tile = (position, image) => {
            const [x, y] = tile_id_to_canvas_coords[position];
            ctx.drawImage(image, x, y, tile_width, tile_height);
        }

        sorted_full.forEach((image_name, index) => {
            const img = frame_full[image_name];
            const position_0 = index * 2;
            const position_1 = index * 2 + 1;
            
            draw_tile(position_0, img);
            draw_tile(position_0, frame_0);
            this.texture_name_to_atlas_coord[image_name + "_0"] = tile_id_to_atlas_coords[position_0];
            
            draw_tile(position_1, img);
            draw_tile(position_1, frame_1);
            this.texture_name_to_atlas_coord[image_name + "_1"] = tile_id_to_atlas_coords[position_1];
        });
        
        sorted_null.forEach((image_name, index) => {
            const img = frame_null[image_name];
            const position = index + full_length;
            draw_tile(position, img);
            this.texture_name_to_atlas_coord[image_name] = tile_id_to_atlas_coords[position];
        });
        // console.log('this.canvas :>> ', this.canvas);
        // document.getElementById("app").appendChild(this.canvas);
        // this.canvas.style.position = "absolute"
        // this.canvas.style.zIndex = "10"
        // this.canvas.style.top = 0;
        // this.canvas.style.left = 0;
        // // this.canvas.width = "100%"

        console.log('this :>> ', this);
    }

    // Создаем WebGL текстуру из атласа
    initialize_atlas_texture(gl){
        this.atlas_texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, this.atlas_texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.canvas);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }

    get_texture_id = (texture_name) => this.texture_ids[texture_name] || 0;
    get_texture_coords = (id) => this.texture_coords[id] || this.texture_coords[0];
    get_atlas_texture = () => this.atlas_texture;
}

export const TEXTURE_ATLAS_MANAGER = new TextureAtlasManager();
