import { HEX_PROP_MANAGER } from "/src/main/manager-hexProp.js"
import { BLOCK_ID_MANAGER } from "/src/main/manager-id-block.js"

import { RENDERER_MANAGER } from "/src/game/manager-renderer.js"

export class LayerMeshGL{
    constructor(layer) {
        this.layer = layer;
        this.index_count = 0;
        const gl = RENDERER_MANAGER.get_gl_context();
        this.tex_coord_buffer = gl.createBuffer();
        this.position_buffer = gl.createBuffer();
        this.index_buffer = gl.createBuffer();
    }
    draw_mesh(chunck_data) {
        const positions = [];
        const tex_coords = [];
        const indices = [];
        
        let vertex_index = 0;
    
        const hex_texture_corners_coord_in_chunk = HEX_PROP_MANAGER.hex_texture_corners_coord_in_chunk;
        let data_index = this.layer * 2 - 4;
        for (let hex_index = 0; hex_index < hex_texture_corners_coord_in_chunk.length; hex_index++) {
            data_index += 4;
            const hex_id = chunck_data[data_index];
            const hex_meta = chunck_data[data_index + 1];
            if (hex_id == 0) continue
            const { x1, y1, x2, y2, } = hex_texture_corners_coord_in_chunk[hex_index];
            const block_texture_coords = BLOCK_ID_MANAGER.get_gl_texture_coords(hex_id, this.layer, hex_meta);

            positions.push(x1, y1);
            positions.push(x2, y1);
            positions.push(x2, y2);
            positions.push(x1, y2);
            
            // u1, v1, u2, v2
            tex_coords.push(block_texture_coords[0], block_texture_coords[3]);
            tex_coords.push(block_texture_coords[2], block_texture_coords[3]);
            tex_coords.push(block_texture_coords[2], block_texture_coords[1]);
            tex_coords.push(block_texture_coords[0], block_texture_coords[1]);
            
            const base = vertex_index * 4;
            indices.push(
                base, base + 1, base + 2,
                base, base + 2, base + 3
            );
            vertex_index++;
        }
        const gl = RENDERER_MANAGER.get_gl_context();

        // Загружаем данные в буферы
        gl.bindBuffer(gl.ARRAY_BUFFER, this.position_buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.tex_coord_buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(tex_coords), gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.index_buffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

        this.index_count = indices.length;
    }
    destroy() {
        const gl = RENDERER_MANAGER.get_gl_context();
        if (this.tex_coord_buffer) gl.deleteBuffer(this.tex_coord_buffer);
        if (this.position_buffer) gl.deleteBuffer(this.position_buffer);
        if (this.index_buffer) gl.deleteBuffer(this.index_buffer);
    }
}
