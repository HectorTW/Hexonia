import { RESOURCES_MANAGER } from "/src/main/manager-resources.js"
import { HEX_PROP_MANAGER } from "/src/main/manager-hexProp.js"
import { ID_MANAGER } from "/src/main/manager-id.js"

import { TEXTURE_ATLAS_MANAGER } from "/src/game/manager-texture-atlas.js"

import { RENDERER_MANAGER } from "/src/game/manager-renderer.js"

export class ChunkMeshWebGl{
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.index_count = [0, 0];

        const gl = RENDERER_MANAGER.get_gl_context();
        this.tex_coord_buffer = [gl.createBuffer(), gl.createBuffer()];
        this.position_buffer = [gl.createBuffer(), gl.createBuffer()];
        this.index_buffer = [gl.createBuffer(), gl.createBuffer()];
    }
    draw_chunk(chunck_data) {
        if (!chunck_data) return

        const positions = [[],[]];
        const tex_coords = [[],[]];
        const indices = [[],[]];
        
        let vertex_index = [0, 0];
    
        // Создаем геометрию для каждого тайла
        const hex_texture_corners_coord_in_chunk = HEX_PROP_MANAGER.hex_texture_corners_coord_in_chunk;
        const hex_ids = []
        for (let i = 0; i < hex_texture_corners_coord_in_chunk.length; i++) {
            const dataIndex = 4 * i;
            hex_ids[0] = chunck_data[dataIndex];
            hex_ids[1] = chunck_data[dataIndex + 2];
            const { x1, y1, x2, y2, } = hex_texture_corners_coord_in_chunk[i];
            for (let k = 0; k < 2; k++){
                if (hex_ids[k] == 0) continue
                const block_name = ID_MANAGER.get_block_name(hex_ids[k]);
                const block_texture_name = RESOURCES_MANAGER.get_item("blocks", block_name).texture
                const block_texture_id = TEXTURE_ATLAS_MANAGER.get_texture_id(block_texture_name + "_" + k);
                const block_texture_coords = TEXTURE_ATLAS_MANAGER.get_texture_coords(block_texture_id);

                // Вершины квадрата
                positions[k].push(x1, y1); // левый нижний
                positions[k].push(x2, y1); // правый нижний
                positions[k].push(x2, y2); // правый верхний
                positions[k].push(x1, y2); // левый верхний
                
                // Координаты текстуры
                tex_coords[k].push(block_texture_coords.u1, block_texture_coords.v2); // левый нижний
                tex_coords[k].push(block_texture_coords.u2, block_texture_coords.v2); // правый нижний
                tex_coords[k].push(block_texture_coords.u2, block_texture_coords.v1); // правый верхний
                tex_coords[k].push(block_texture_coords.u1, block_texture_coords.v1); // левый верхний
                
                // Индексы для двух треугольников
                const base = vertex_index[k] * 4;
                indices[k].push(
                    base, base + 1, base + 2,
                    base, base + 2, base + 3
                );
                
                vertex_index[k]++;
            }
        }
        const gl = RENDERER_MANAGER.get_gl_context();

        for (let layer = 0; layer < 2; layer++){
            // Загружаем данные в буферы
            gl.bindBuffer(gl.ARRAY_BUFFER, this.position_buffer[layer]);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions[layer]), gl.STATIC_DRAW);
            gl.bindBuffer(gl.ARRAY_BUFFER, this.tex_coord_buffer[layer]);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tex_coords[layer]), gl.STATIC_DRAW);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.index_buffer[layer]);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices[layer]), gl.STATIC_DRAW);

            this.index_count[layer] = indices[layer].length;
        }
    }



    destroy() {
        const gl = RENDERER_MANAGER.get_gl_context();
        if (this.tex_coord_buffer) gl.deleteBuffer(this.tex_coord_buffer);
        if (this.position_buffer) gl.deleteBuffer(this.position_buffer);
        if (this.index_buffer) gl.deleteBuffer(this.index_buffer);
    }
}
