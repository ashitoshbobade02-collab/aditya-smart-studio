use std::{fs, path::Path};

fn make_placeholder_icon() -> Vec<u8> {
    let size = 64usize;
    let mut pixels = vec![0u8; size * size * 4];
    for y in 0..size {
        for x in 0..size {
            let i = ((size - 1 - y) * size + x) * 4;
            pixels[i..i + 4].copy_from_slice(&[35, 28, 17, 255]);
            let left = (x as isize - 32).abs();
            let on_left = y > 13 && y < 54 && (left - (y as isize - 32).abs() / 2).abs() <= 3;
            let on_right = y > 13 && y < 54 && ((x as isize - 32) - (y as isize - 32) / 2).abs() <= 3 && x > 32;
            let crossbar = (y >= 39 && y <= 44 && x >= 18 && x <= 46);
            if on_left || on_right {
                pixels[i..i + 4].copy_from_slice(&[67, 78, 231, 255]);
            }
            if crossbar {
                pixels[i..i + 4].copy_from_slice(&[255, 255, 255, 255]);
            }
        }
    }

    let image_size = pixels.len() + size * 8;
    let resource_size = 40 + image_size;
    let mut ico = Vec::with_capacity(22 + resource_size);
    ico.extend_from_slice(&[0, 0, 1, 0, 1, 0]);
    ico.extend_from_slice(&[64, 64, 0, 0, 1, 0, 32, 0]);
    ico.extend_from_slice(&(resource_size as u32).to_le_bytes());
    ico.extend_from_slice(&22u32.to_le_bytes());
    ico.extend_from_slice(&40u32.to_le_bytes());
    ico.extend_from_slice(&(size as i32).to_le_bytes());
    ico.extend_from_slice(&((size * 2) as i32).to_le_bytes());
    ico.extend_from_slice(&1u16.to_le_bytes());
    ico.extend_from_slice(&32u16.to_le_bytes());
    ico.extend_from_slice(&0u32.to_le_bytes());
    ico.extend_from_slice(&(pixels.len() as u32).to_le_bytes());
    ico.extend_from_slice(&[0u8; 16]);
    ico.extend_from_slice(&pixels);
    ico.extend_from_slice(&vec![0u8; size * 8]);
    ico
}

fn main() {
    let icon_dir = Path::new("icons");
    let icon_path = icon_dir.join("icon.ico");
    if !icon_path.exists() {
        fs::create_dir_all(icon_dir).expect("could not create Tauri icon directory");
        fs::write(&icon_path, make_placeholder_icon()).expect("could not create placeholder app icon");
    }
    tauri_build::build()
}
