use serde::{Deserialize, Serialize};
use tauri::ipc::Channel;
use validator::Validate;

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppInfoResponse {
    pub name: String,
    pub version: String,
    pub tauri_version: String,
    pub app_env: String,
    pub platform: String,
}

#[derive(Debug, Deserialize, Validate)]
#[serde(rename_all = "camelCase")]
pub struct PingRequest {
    #[validate(length(
        min = 1,
        max = 120,
        message = "Message must be between 1 and 120 characters"
    ))]
    pub message: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PingStreamEvent {
    pub stage: String,
    pub progress: u8,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PingResponse {
    pub echo: String,
    pub received_len: usize,
    pub status: String,
}

#[tauri::command]
pub fn get_app_info(app: tauri::AppHandle) -> Result<AppInfoResponse, String> {
    let pkg = app.package_info();
    let app_env = std::env::var("APP_ENV").unwrap_or_else(|_| "development".to_string());

    Ok(AppInfoResponse {
        name: pkg.name.clone(),
        version: pkg.version.to_string(),
        tauri_version: tauri::VERSION.to_string(),
        app_env,
        platform: std::env::consts::OS.to_string(),
    })
}

#[tauri::command]
pub fn ping_core(
    payload: PingRequest,
    on_event: Channel<PingStreamEvent>,
) -> Result<PingResponse, String> {
    payload
        .validate()
        .map_err(|err| format!("Validation error: {err}"))?;

    let _ = on_event.send(PingStreamEvent {
        stage: "validated".to_string(),
        progress: 50,
    });

    let trimmed = payload.message.trim().to_string();
    let received_len = trimmed.chars().count();

    let _ = on_event.send(PingStreamEvent {
        stage: "completed".to_string(),
        progress: 100,
    });

    Ok(PingResponse {
        echo: format!("Rust Core ACK: {trimmed}"),
        received_len,
        status: "ok".to_string(),
    })
}
