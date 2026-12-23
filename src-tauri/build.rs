fn main() {
    if std::env::var("CARGO_CFG_TARGET_ENV").as_deref() == Ok("gnu") {
        for lib in [
            "oleaut32",
            "ole32",
            "runtimeobject",
            "propsys",
            "rpcrt4",
            "gdi32",
            "msimg32",
            "shell32",
            "shlwapi",
            "uxtheme",
            "dwmapi",
            "imm32",
            "winmm",
            "version",
            "comctl32",
        ] {
            println!("cargo:rustc-link-lib={lib}");
        }

        // WinLibs GCC links default-manifest.o via %:if-exists(default-manifest.o%s),
        // which collides with tauri-winres's embedded manifest in GNU ld.
        if let Ok(out_dir) = std::env::var("OUT_DIR") {
            let empty_c = std::path::Path::new(&out_dir).join("empty_manifest.c");
            let manifest_o = std::path::Path::new(&out_dir).join("default-manifest.o");
            if std::fs::write(&empty_c, "").is_ok() {
                let status = std::process::Command::new("x86_64-w64-mingw32-gcc")
                    .args(["-c", empty_c.to_str().unwrap_or_default(), "-o"])
                    .arg(&manifest_o)
                    .status();
                if status.is_ok_and(|s| s.success()) {
                    println!("cargo:rustc-link-arg-bins=-B{out_dir}");
                }
            }
        }
    }
    tauri_build::build()
}
