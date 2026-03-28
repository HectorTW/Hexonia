import { INPUT_MANAGER } from "/src/main/manager-input.js"

import { TEXTURE_ATLAS_MANAGER } from "/src/main/manager-texture-atlas.js"
import { CHUNK_MANAGER } from "/src/game/manager-chunk.js"

export class RendererGlManager {
    constructor() {}
    initialize(){
        this.frames_per_second = 0;
        this.frames_per_second_count = 0;
        this.last_sekond_time = performance.now();

        this.canvas = document.createElement("canvas");
        this.canvas.id = "canvas-game";
        document.getElementById("app").appendChild(this.canvas);

        this.gl = this.canvas.getContext('webgl', { alpha: true });
        this.gl.enable(this.gl.BLEND);
        this.gl.blendFunc(this.gl.SRC_ALPHA, this.gl.ONE_MINUS_SRC_ALPHA);
        if (!this.gl) {
            throw new Error('WebGL не поддерживается');
        }

        this.init_shaders();
        this.init_buffers();
        this.resize_all_canvas();

        TEXTURE_ATLAS_MANAGER.initialize_atlas_texture(this.gl);
    }
    init_shaders() {
        const gl = this.gl
        const vertex_shader_source = `
            attribute vec2 a_position;
            attribute vec2 a_texCoord;
            
            uniform mat3 u_matrix;
            
            varying vec2 v_texCoord;
            
            void main() {
                gl_Position = vec4((u_matrix * vec3(a_position, 1.0)).xy, 0.0, 1);
                v_texCoord = a_texCoord;
            }
        `;

        const fragment_shader_source = `
            precision mediump float;
            
            uniform sampler2D u_texture;
            
            varying vec2 v_texCoord;
            
            void main() {
                gl_FragColor = texture2D(u_texture, v_texCoord);
            }
        `;

        // const fragment_shader_source = `
        //     precision mediump float;
            
        //     uniform sampler2D u_texture;
            
        //     varying vec2 v_texCoord;
            
        //     void main() {
        //         vec4 texColor = texture2D(u_texture, v_texCoord);
        //         gl_FragColor = vec4(0.0, 0.0, 0.0, texColor.a * 0.7);
        //     }
        // `;

        const vertex_shader = this.create_shader(gl.VERTEX_SHADER, vertex_shader_source);
        const fragment_shader = this.create_shader(gl.FRAGMENT_SHADER, fragment_shader_source);
        
        const program = this.create_program(vertex_shader, fragment_shader);
        this.program = program;
        
        gl.useProgram(program);

        this.attrib_locations = {
            position: gl.getAttribLocation(program, 'a_position'),
            tex_coord: gl.getAttribLocation(program, 'a_texCoord')
        };

        this.uniform_locations = {
            matrix: gl.getUniformLocation(program, 'u_matrix'),
            texture: gl.getUniformLocation(program, 'u_texture')
        };
    }
    create_shader(type, source) {
        const gl = this.gl;
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error('Ошибка компиляции шейдера:', gl.getShaderInfoLog(shader));
            gl.deleteShader(shader);
            return null;
        }
        
        return shader;
    }
    create_program(vertex_shader, fragment_shader) {
        const gl = this.gl;
        const program = this.gl.createProgram();
        gl.attachShader(program, vertex_shader);
        gl.attachShader(program, fragment_shader);
        gl.linkProgram(program);
        
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            console.error('Ошибка линковки программы:', gl.getProgramInfoLog(program));
            gl.deleteProgram(program);
            return null;
        }
        
        return program;
    }
    init_buffers() {
        const gl = this.gl

        gl.useProgram(this.program);
        gl.enableVertexAttribArray(this.attrib_locations.position);
        gl.enableVertexAttribArray(this.attrib_locations.tex_coord);
    }
    update(){
        if (INPUT_MANAGER.is_window_resized()){
            this.resize_all_canvas();
        }
        const currentTime = performance.now();
        if (currentTime - this.last_sekond_time >= 1000) {
            this.frames_per_second = this.frames_per_second_count
            this.frames_per_second_count = 0;
            this.last_sekond_time = currentTime;
        }
    }
    draw(){
        const gl = this.gl;
        const canvas = this.canvas;
        this.frames_per_second_count++;

        // clear
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0.0, 0.0, 0.0, 0.0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, TEXTURE_ATLAS_MANAGER.get_atlas_texture());
        gl.uniform1i(this.uniform_locations.texture, 0);
        // Отрисовываем видимые чанки
        gl.useProgram(this.program);
        Object.values(CHUNK_MANAGER.chunk_mesh_container).forEach(chunk_mesh => {
            this.render_layer_mesh(chunk_mesh, "layer_0");
        });
        Object.values(CHUNK_MANAGER.chunk_mesh_container).forEach(chunk_mesh => {
            this.render_layer_mesh(chunk_mesh, "layer_1");
        });
    }
    render_layer_mesh(chunk_mesh, layer) {
        const layer_mesh = chunk_mesh.layers[layer]
        const gl = this.gl;
        // if (layer == 1) 
        // Привязываем буферы чанка
        gl.bindBuffer(gl.ARRAY_BUFFER, layer_mesh.position_buffer);
        gl.vertexAttribPointer(this.attrib_locations.position, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, layer_mesh.tex_coord_buffer);
        gl.vertexAttribPointer(this.attrib_locations.tex_coord, 2, gl.FLOAT, false, 0, 0);

        // Вычисляем матрицу преобразования для чанка
        const matrix = chunk_mesh.get_chunk_matrix();
        gl.uniformMatrix3fv(this.uniform_locations.matrix, false, matrix);

        // Отрисовываем
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, layer_mesh.index_buffer);
        gl.drawElements(gl.TRIANGLES, layer_mesh.index_count, gl.UNSIGNED_SHORT, 0);
    }
    resize_all_canvas(){
        const window_inner_width = window.innerWidth;
        const window_inner_height = window.innerHeight;

        this.canvas.width = window_inner_width;
        this.canvas.height = window_inner_height;

        this.gl.viewport(0, 0, window_inner_width, window_inner_height);
    }
    get_gl_context = () => this.gl
}

