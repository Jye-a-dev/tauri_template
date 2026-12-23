mod commands;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    dotenvy::dotenv().ok();

    tauri::Builder::default()
        .setup(|app| {
            // Ensure main WebviewWindow is registered and accessible in Tauri v2
            let _main_window: Option<tauri::WebviewWindow> = app.get_webview_window("main");
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::example::get_app_info,
            commands::example::ping_core,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
