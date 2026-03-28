class hexProp  {
    constructor() {
        this.chunk_depth = 16;
        this.hex_width_px = 54;
        this.hex_height_px = 60;
        this.hex_global_width = this.hex_width_px/this.hex_height_px;
        
        this.chunk_height_px = this.hex_height_px * (this.chunk_depth * 3/4 + 0.5);
        this.chunk_width_px = this.hex_width_px * (this.chunk_depth + 0.5);

        this.hex_ratio = this.hex_width_px/this.hex_height_px;
        
        // Заполняем координаты углов текстур блоков в чанке
        this.hex_texture_corners_coord_in_chunk = [];
        for (let x = 0; x < this.chunk_depth; x++){
            for (let y = 0; y < this.chunk_depth; y++){
                let x_coord = x * this.hex_global_width - this.hex_global_width*0.5;
                if (y % 2 == 1) {
                    x_coord += this.hex_global_width/2;
                }
                let y_coord = y * 0.75 * 1 - 0.5;
                this.hex_texture_corners_coord_in_chunk.push({
                    "x1": x_coord,
                    "y1": y_coord,
                    "x2": x_coord + this.hex_global_width,
                    "y2": y_coord + 1
                });
            }
        }
        console.log('this.hex_texture_corners_coord_in_chunk :>> ', this.hex_texture_corners_coord_in_chunk);

        this.hex_texture_corners_coord_in_chunk_px = [];
        for (let x = 0; x < this.chunk_depth; x++){
            for (let y = 0; y < this.chunk_depth; y++){
                let yCoord = y * 0.75 * this.hex_height_px;
                let xCoord = x * this.hex_width_px;
                if (y % 2 == 1) {
                    xCoord += this.hex_width_px/2;
                }
                this.hex_texture_corners_coord_in_chunk_px.push({"x": xCoord, "y": yCoord});
            }
        }
    
        // Заполняем координаты точек построения шестиугольной рамки
        // относительно центра блока
        const height = this.hex_texture_height
        const width = this.hex_texture_width
        this.frame_point = [
            [0, height/2],
            [width/2, height/4],
            [width/2, -height/4],
            [0, -height/2],
            [-width/2, -height/4],
            [-width/2, height/4]
        ];

        this.neighbors = [
            [
                [-1, -1],
                [ 0, -1],
                [ 1,  0],
                [ 0,  1],
                [-1,  1],
                [-1,  0],
            ],[
                [ 0, -1],
                [ 1, -1],
                [ 1,  0],
                [ 1,  1],
                [ 0,  1],
                [-1,  0],
            ]
        ]
    }
}

export const HEX_PROP_MANAGER  = new hexProp ();