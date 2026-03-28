import { SETINGS_MANAGER } from "/src/main/manager-setings.js"

import { WORKER_MANAGER } from "/src/game/manager-worker.js"
import { CAMERA_MANAGER } from "/src/game/manager-camera.js"

import { ChunkMesh2d } from "/src/game/2d-ChunkMesh.js"
import { ChunkMeshGL } from "/src/game/gl-ChunkMesh.js"

class ChunkManager {
    constructor() {}
    initialize(){
        this.received_chunks_data_list = {};
        this.chunk_mesh_container = {};
        if (SETINGS_MANAGER["rendering-mode"] === "2d"){
            this.ChunkMesh = ChunkMesh2d;
        } else if (SETINGS_MANAGER["rendering-mode"] == "webgl") {
            this.ChunkMesh = ChunkMeshGL;
        }
        this.check_view_distance()
        console.log('this :>> ', this);
    }
    update(){
        for (const chunk_name in this.received_chunks_data_list) {
            const chunk_mesh = this.chunk_mesh_container[chunk_name];
            if (!chunk_mesh) continue
            chunk_mesh.draw_mesh(this.received_chunks_data_list[chunk_name]);
        }
        this.received_chunks_data_list = {};
    }
    check_view_distance(){
        const centerX = CAMERA_MANAGER.center_chunk_coord.x;
        const centerY = CAMERA_MANAGER.center_chunk_coord.y;
        // Add
        const addDist = SETINGS_MANAGER["render-distance"];
        const addMinX = centerX - addDist + 1;
        const addMaxX = centerX + addDist;
        const addMinY = centerY - addDist + 1;
        const addMaxY = centerY + addDist;
        for (let x = addMinX; x < addMaxX; x++) {
            for (let y = addMinY; y < addMaxY; y++) {
                const chunkCoordName = x + "," + y;
                if (!(chunkCoordName in this.chunk_mesh_container)) {
                    this.chunk_mesh_container[chunkCoordName] = new this.ChunkMesh(x, y);
                    WORKER_MANAGER.postMessage( 
                        "get_chunk_data",
                        {"chunk_coord_name": x + "," + y} 
                    )
                }
            }
        }

        // Remove
        const removeDist = SETINGS_MANAGER["render-distance"] + SETINGS_MANAGER["render-threshold"];
        const removeMinX = centerX - removeDist;
        const removeMaxX = centerX + removeDist;
        const removeMinY = centerY - removeDist;
        const removeMaxY = centerY + removeDist;
        for (const chunkCoordName in this.chunk_mesh_container) {
            const chink_mesh = this.chunk_mesh_container[chunkCoordName]
            const coord_x = chink_mesh.x
            const coord_y = chink_mesh.y
            if (
                coord_x < removeMinX ||
                coord_x > removeMaxX ||
                coord_y < removeMinY ||
                coord_y > removeMaxY
            ) {
                delete this.chunk_mesh_container[chunkCoordName];
            }
        }

        this.minChunk = {x: removeMinX, y: removeMinY};
    }
}



export const CHUNK_MANAGER = new ChunkManager();
