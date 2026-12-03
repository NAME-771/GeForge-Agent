use std::env;
use std::fs;
use std::path::{Path, PathBuf};

fn collect_files_recursive(base: &Path, dir: &Path, out: &mut Vec<(String, PathBuf)>) {
    let Ok(entries) = fs::read_dir(dir) else {
        return;
    };
    let mut paths: Vec<PathBuf> = entries.flatten().map(|e| e.path()).collect();
    paths.sort();
    for path in paths {
        if path.is_dir() {
            collect_files_recursive(base, &path, out);
        } else if path.is_file() {
            if let Ok(rel) = path.strip_prefix(base) {
                let rel_posix = rel.to_string_lossy().replace('\\', "/");
                out.push((rel_posix, path));
            }
        }
    }
}

fn main() {
    let manifest_dir = PathBuf::from(env::var("CARGO_MANIFEST_DIR").unwrap());
    let skills_dir = manifest_dir.join("assets").join("skills");
    println!("cargo:rerun-if-changed={}", skills_dir.display());

    let mut collected: Vec<(String, PathBuf)> = Vec::new();
    if skills_dir.is_dir() {
        collect_files_recursive(&skills_dir, &skills_dir, &mut collected);
    }

    let out_dir = PathBuf::from(env::var("OUT_DIR").unwrap());
    let dest = out_dir.join("bundled_skills.rs");

    let mut code = String::from("pub static BUNDLED_SKILL_FILES: &[(&str, &[u8])] = &[\n");
    for (rel_posix, abs_path) in collected {
        println!("cargo:rerun-if-changed={}", abs_path.display());
        let abs_str = abs_path.to_string_lossy().replace('\\', "/");
        code.push_str(&format!(
            "    ({:?}, include_bytes!({:?})),\n",
            rel_posix, abs_str
        ));
    }
    code.push_str("];\n");

    fs::write(&dest, code).expect("Failed to write bundled_skills.rs");
}
