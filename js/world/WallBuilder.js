// ============================================================
// WALL BUILDER — Grid 2D → wall geometry (merged by type)
// ============================================================
class WallBuilder {
    constructor(assets) {
        this.assets = assets;
    }

    build(grid, width, height, cellSize, wallHeight, scene) {
        // Group wall faces by type
        const facesByType = {};

        for (let z = 0; z < height; z++) {
            for (let x = 0; x < width; x++) {
                const wallType = grid[z][x];
                if (wallType === 0) continue;

                // Check each face — only create if adjacent cell is empty
                const wx = x * cellSize;
                const wz = z * cellSize;

                // North face (z-1)
                if (z === 0 || grid[z - 1][x] === 0) {
                    this._addFace(facesByType, wallType, wx, 0, wz, cellSize, wallHeight, 'north');
                }
                // South face (z+1)
                if (z === height - 1 || grid[z + 1][x] === 0) {
                    this._addFace(facesByType, wallType, wx, 0, wz + cellSize, cellSize, wallHeight, 'south');
                }
                // West face (x-1)
                if (x === 0 || grid[z][x - 1] === 0) {
                    this._addFace(facesByType, wallType, wx, 0, wz, cellSize, wallHeight, 'west');
                }
                // East face (x+1)
                if (x === width - 1 || grid[z][x + 1] === 0) {
                    this._addFace(facesByType, wallType, wx + cellSize, 0, wz, cellSize, wallHeight, 'east');
                }
            }
        }

        // Create merged geometry for each wall type
        for (const type in facesByType) {
            const faces = facesByType[type];
            const geometry = new THREE.BufferGeometry();
            const positions = [];
            const uvs = [];
            const normals = [];
            const indices = [];
            let vertexOffset = 0;

            for (const face of faces) {
                const { verts, normal, uv } = face;
                for (let i = 0; i < 4; i++) {
                    positions.push(verts[i * 3], verts[i * 3 + 1], verts[i * 3 + 2]);
                    normals.push(normal[0], normal[1], normal[2]);
                    uvs.push(uv[i * 2], uv[i * 2 + 1]);
                }
                indices.push(
                    vertexOffset, vertexOffset + 1, vertexOffset + 2,
                    vertexOffset, vertexOffset + 2, vertexOffset + 3
                );
                vertexOffset += 4;
            }

            geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
            geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
            geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
            geometry.setIndex(indices);

            const material = this.assets.getWallMaterial(parseInt(type));
            const mesh = new THREE.Mesh(geometry, material);
            scene.add(mesh);
        }
    }

    _addFace(facesByType, wallType, x, y, z, size, height, dir) {
        if (!facesByType[wallType]) facesByType[wallType] = [];

        let verts, normal;
        const uvData = [0, 0, 1, 0, 1, 1, 0, 1];

        switch (dir) {
            case 'north':
                verts = [
                    x, y, z,
                    x + size, y, z,
                    x + size, y + height, z,
                    x, y + height, z,
                ];
                normal = [0, 0, -1];
                break;
            case 'south':
                verts = [
                    x + size, y, z,
                    x, y, z,
                    x, y + height, z,
                    x + size, y + height, z,
                ];
                normal = [0, 0, 1];
                break;
            case 'west':
                verts = [
                    x, y, z + size,
                    x, y, z,
                    x, y + height, z,
                    x, y + height, z + size,
                ];
                normal = [-1, 0, 0];
                break;
            case 'east':
                verts = [
                    x, y, z,
                    x, y, z + size,
                    x, y + height, z + size,
                    x, y + height, z,
                ];
                normal = [1, 0, 0];
                break;
        }

        facesByType[wallType].push({ verts, normal, uv: uvData });
    }
}
