// ============================================================
// FLOOR & CEILING — Textured planes for open cells
// ============================================================
class FloorCeiling {
    constructor(assets) {
        this.assets = assets;
    }

    build(grid, width, height, cellSize, ceilingHeight, scene) {
        // Collect open cells
        const floorPositions = [];
        const ceilPositions = [];

        for (let z = 0; z < height; z++) {
            for (let x = 0; x < width; x++) {
                if (grid[z][x] === 0) {
                    floorPositions.push(x, z);
                    ceilPositions.push(x, z);
                }
            }
        }

        // Floor
        if (floorPositions.length > 0) {
            const floorGeo = this._buildPlaneGeometry(floorPositions, cellSize, 0, true);
            const floorMesh = new THREE.Mesh(floorGeo, this.assets.materials.floor);
            scene.add(floorMesh);
        }

        // Ceiling
        if (ceilPositions.length > 0) {
            const ceilGeo = this._buildPlaneGeometry(ceilPositions, cellSize, ceilingHeight, false);
            const ceilMesh = new THREE.Mesh(ceilGeo, this.assets.materials.ceiling);
            scene.add(ceilMesh);
        }
    }

    _buildPlaneGeometry(cells, cellSize, yPos, faceUp) {
        const positions = [];
        const uvs = [];
        const normals = [];
        const indices = [];
        let vertexOffset = 0;
        const ny = faceUp ? 1 : -1;

        for (let i = 0; i < cells.length; i += 2) {
            const cx = cells[i];
            const cz = cells[i + 1];
            const x = cx * cellSize;
            const z = cz * cellSize;

            if (faceUp) {
                positions.push(
                    x, yPos, z,
                    x + cellSize, yPos, z,
                    x + cellSize, yPos, z + cellSize,
                    x, yPos, z + cellSize,
                );
            } else {
                positions.push(
                    x, yPos, z + cellSize,
                    x + cellSize, yPos, z + cellSize,
                    x + cellSize, yPos, z,
                    x, yPos, z,
                );
            }

            normals.push(0, ny, 0, 0, ny, 0, 0, ny, 0, 0, ny, 0);
            uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
            indices.push(
                vertexOffset, vertexOffset + 1, vertexOffset + 2,
                vertexOffset, vertexOffset + 2, vertexOffset + 3
            );
            vertexOffset += 4;
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geo.setIndex(indices);
        return geo;
    }
}
