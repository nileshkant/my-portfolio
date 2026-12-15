// One worker owns this instance. Buffers are resized only before JS takes a view.
use std::sync::Mutex;

#[derive(Default)]
struct Mesh {
    input: Vec<f32>,
    vertices: Vec<f32>,
    indices: Vec<u32>,
}
static MESH: Mutex<Mesh> = Mutex::new(Mesh {
    input: Vec::new(),
    vertices: Vec::new(),
    indices: Vec::new(),
});

#[no_mangle]
pub extern "C" fn reserve(source: usize, vertices: usize, indices: usize) -> *mut f32 {
    let mut mesh = MESH.lock().unwrap();
    mesh.input.resize(source, 0.);
    mesh.vertices.clear();
    mesh.indices.clear();
    mesh.vertices.reserve(vertices * 10);
    mesh.indices.reserve(indices);
    mesh.input.as_mut_ptr()
}

#[no_mangle]
pub extern "C" fn vertices() -> *const f32 {
    MESH.lock().unwrap().vertices.as_ptr()
}
#[no_mangle]
pub extern "C" fn indices() -> *const u32 {
    MESH.lock().unwrap().indices.as_ptr()
}

// A template contains XYZ positions, normals, then optional local triangle indices.
// Each instance has an affine matrix, inverse-transpose normal matrix, linear
// colour and two wind parameters. Keep hard edges and the original topology.
#[no_mangle]
pub extern "C" fn append(offset: usize, count: usize, elements: usize, lit: bool) {
    let mut mesh = MESH.lock().unwrap();
    let Mesh {
        input,
        vertices,
        indices,
    } = &mut *mesh;
    let base = (vertices.len() / 10) as u32;
    let m = &input[..16];
    let n = &input[16..25];
    let source = &input[offset..];
    for i in 0..count {
        let p = &source[i * 3..];
        let v = &source[(i + count) * 3..];
        let axis = |j: usize| m[j] * p[0] + m[j + 4] * p[1] + m[j + 8] * p[2] + m[j + 12];
        let normal = |j: usize| n[j] * v[0] + n[j + 3] * v[1] + n[j + 6] * v[2];
        let (x, y, z) = (axis(0), axis(1), axis(2));
        let (a, b, c) = (normal(0), normal(1), normal(2));
        let len = (a * a + b * b + c * c).sqrt().max(1e-12);
        let bend = match input[28] as u8 {
            1 => -(x - input[29]) * 0.172,
            2 => (y - input[29]).max(0.) * 0.048,
            3 => (y - input[29]).min(0.) * 0.47,
            _ => 0.,
        };
        let (mut r, mut g, mut blue) = (input[25], input[26], input[27]);
        if lit && x * x + z * z < 64. && y > 0.15 {
            let warm = 1. + 0.63 * (x * 2.22 + 1.44).sin().max(0.) + 0.26 * (y * 0.94).cos();
            r *= warm;
            g *= warm * 0.95;
            blue *= warm * 0.84;
        }
        vertices.extend_from_slice(&[x, y, z, a / len, b / len, c / len, r, g, blue, bend]);
    }
    if elements == 0 {
        indices.extend(base..base + count as u32);
    } else {
        indices.extend(
            source[count * 6..count * 6 + elements]
                .iter()
                .map(|&i| base + i as u32),
        );
    }
}
