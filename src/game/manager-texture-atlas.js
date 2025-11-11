import { RESOURCES_MANAGER } from "/src/main/manager-resources.js"
import { RENDERER_MANAGER } from "/src/game/manager-renderer.js"

class TextureAtlasManager {
    constructor() {
        this.textures = []; // id -> ImageData
        this.texture_ids = {}; // имя файла -> id
        this.texture_coords = []; // id -> {u1, v1, u2, v2}
        this.atlas_texture = null;
        this.atlas_width = 0;
        this.atlas_height = 0;
        this.tile_width = 52;
        this.tile_height = 60;
        this.atlas_tile_width = 0;
        this.atlas_tile_height = 0;
        this.canvas = null;
    }
    async initialize(){
        const gl = RENDERER_MANAGER.get_gl_context();

        // Создаём id для текстур
        const images = RESOURCES_MANAGER.get_hexagon_texture_container();
        const sorted_keys = Object.keys(images).sort();
        for (let index = 0; index < sorted_keys.length; index++) {
            const image_name = sorted_keys[index];
            const image = images[image_name];
            this.texture_ids[image_name] = index;
            this.textures[index] = image;
        }
        console.log('this :>> ', this);

        // Создаём атлас
        const padding = 1;
        const textures_per_row = Math.ceil(Math.sqrt(this.textures.length));
        const textures_per_col = Math.ceil(this.textures.length / textures_per_row);
        
        this.atlas_tile_width = this.tile_width + padding * 2;
        this.atlas_tile_height = this.tile_height + padding * 2;
        this.atlas_width = textures_per_row * this.atlas_tile_width;
        this.atlas_height = textures_per_col * this.atlas_tile_height;

        this.canvas = document.createElement('canvas');
        this.canvas.width = this.atlas_width;
        this.canvas.height = this.atlas_height;
        // document.getElementById("app").appendChild(this.canvas)
        const ctx = this.canvas.getContext('2d');

        ctx.fillStyle = "RGBA(0, 0, 0, 0)";
        ctx.fillRect(0, 0, this.atlas_width, this.atlas_height);

        // Размещаем текстуры в атласе
        for (let index = 0; index < this.textures.length; index++){
            const image = this.textures[index];

            const row = Math.floor(index / textures_per_row);
            const col = index % textures_per_row;
            
            const x = col * this.atlas_tile_width + padding;
            const y = row * this.atlas_tile_height + padding;

            ctx.drawImage(image, x, y, this.tile_width, this.tile_height);

            const u1 = x / this.atlas_width;
            const v1 = y / this.atlas_height;
            const u2 = (x + this.tile_width) / this.atlas_width;
            const v2 = (y + this.tile_height) / this.atlas_height;

            this.texture_coords[index] = { u1, v1, u2, v2 };
        }

        // Создаем WebGL текстуру из атласа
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
