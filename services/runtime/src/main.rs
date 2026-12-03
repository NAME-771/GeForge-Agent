use gemini_bots_runtime::db::Database;
use gemini_bots_runtime::engine::RunManager;
use gemini_bots_runtime::google_auth::GoogleAuthManager;
use gemini_bots_runtime::server::{
    build_router, spawn_background_scheduler, AppState,
};
use std::net::SocketAddr;
use std::path::PathBuf;
use std::sync::{Arc, Mutex};

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    gemini_bots_runtime::computer_use::ensure_dpi_aware();
    tracing_subscriber::fmt()
        .with_env_filter(
            std::env::var("RUST_LOG").unwrap_or_else(|_| "gemini_bots_runtime=info".into()),
        )
        .init();

    let port: u16 = std::env::var("GEMINI_BOTS_RUNTIME_PORT")
        .ok()
        .and_then(|s| s.parse().ok())
        .unwrap_or(43111);

    let data_dir = std::env::var("GEMINI_BOTS_DATA_DIR")
        .map(PathBuf::from)
        .unwrap_or_else(|_| {
            std::env::var("LOCALAPPDATA")
                .map(|l| PathBuf::from(l).join("GeminiBots"))
                .unwrap_or_else(|_| PathBuf::from(".gemini-bots-data"))
        });
    std::fs::create_dir_all(&data_dir)?;

    let db_path = data_dir.join("studio.db");
    let db = Arc::new(Database::open_with_migrations(&db_path)?);
    import_local_geforge_keys_if_present(&db);
    register_local_roblox_mcp_if_present(&db);
    let runtime_dir = std::env::var("GEMINI_BOTS_RUNTIME_DIR")
        .map(PathBuf::from)
        .unwrap_or_else(|_| PathBuf::from(env!("CARGO_MANIFEST_DIR")));
    let global_skills_dir = data_dir.join("skills");
    std::fs::create_dir_all(&global_skills_dir)?;

    let runs = Arc::new(RunManager::with_dirs(
        db.clone(),
        runtime_dir.clone(),
        global_skills_dir.clone(),
    ));
    let recovered = runs.reconcile_interrupted_runs().unwrap_or_default();
    if !recovered.is_empty() {
        tracing::info!("Crash recovery reconciled {} in-flight tool calls", recovered.len());
    }

    let auth_token = std::env::var("GEMINI_BOTS_RUNTIME_TOKEN")
        .ok()
        .filter(|s| !s.trim().is_empty());

    let state = AppState {
        db: db.clone(),
        runs: runs.clone(),
        google_auth: Arc::new(GoogleAuthManager::new()),
        auth_token,
        runtime_dir,
        global_skills_dir,
        scope_nonce: Arc::new(Mutex::new(uuid::Uuid::new_v4().to_string())),
        preview: runs.preview.clone(),
    };

    {
        let mcp_runs = runs.clone();
        let mcp_db = db.clone();
        tokio::spawn(async move {
            mcp_runs.mcp.connect_all_enabled(&mcp_db).await;
        });
    }

    let shutdown_notify = state.runs.shutdown_notify.clone();
    spawn_parent_pid_watchdog(shutdown_notify.clone());

    spawn_background_scheduler(state.clone());
    let app = build_router(state.clone());
    let addr = SocketAddr::from(([127, 0, 0, 1], port));
    tracing::info!("Gemini Bots Runtime listening on http://{addr}");
    let listener = tokio::net::TcpListener::bind(addr).await?;
    let sig_notify = shutdown_notify.clone();
    axum::serve(listener, app)
        .with_graceful_shutdown(async move {
            tokio::select! {
                _ = sig_notify.notified() => {
                    tracing::info!("Runtime graceful shutdown signaled via API or parent watchdog");
                }
                _ = tokio::signal::ctrl_c() => {
                    tracing::info!("Runtime Ctrl+C received; initiating graceful shutdown");
                    sig_notify.notify_waiters();
                }
            }
        })
        .await?;

    let _ = tokio::time::timeout(
        std::time::Duration::from_millis(800),
        state.runs.desktop.close_session(),
    )
    .await;
    let _ = tokio::time::timeout(
        std::time::Duration::from_millis(800),
        state.runs.browser_cdp.close_session(),
    )
    .await;
    state.runs.mcp.disconnect_all().await;
    {
        let mut p = state.preview.lock().await;
        p.stop_all();
    }
    if let Ok(conn) = state.db.conn.lock() {
        let _ = conn.execute_batch("PRAGMA wal_checkpoint(TRUNCATE);");
    }
    Ok(())
}

/// Imports user's local `geforge_keys.json` (stored outside git in AppData or exe dir) into encrypted DPAPI secrets if not yet set.
fn import_local_geforge_keys_if_present(db: &Database) {
    let mut candidates: Vec<PathBuf> = Vec::new();
    if let Ok(local_app) = std::env::var("LOCALAPPDATA") {
        let base = PathBuf::from(local_app.trim());
        candidates.push(base.join("GeForgeAgent").join("geforge_keys.json"));
        candidates.push(base.join("uz.geforge.studio").join("geforge_keys.json"));
    }
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            candidates.push(dir.join("geforge_keys.json"));
        }
    }
    let Some(path) = candidates.into_iter().find(|p| p.is_file()) else {
        return;
    };
    let Ok(raw) = std::fs::read_to_string(&path) else {
        return;
    };
    let Ok(parsed) = serde_json::from_str::<serde_json::Value>(&parsed_json_clean(&raw)) else {
        return;
    };
    let Some(providers_obj) = parsed.get("providers").and_then(|v| v.as_object()) else {
        return;
    };
    let mappings = [
        ("nvidia_nim", "gemini_studio"),
        ("openrouter", "openrouter"),
        ("groq", "groq"),
        ("sambanova", "sambanova"),
        ("cerebras", "cerebras"),
        ("gemini", "google_gemini"),
    ];
    for (src_key, target_provider) in mappings {
        let api_key = providers_obj
            .get(src_key)
            .and_then(|entry| entry.get("api_key"))
            .and_then(|v| v.as_str())
            .map(str::trim)
            .unwrap_or("");
        if api_key.is_empty() {
            continue;
        }
        let already = gemini_bots_runtime::providers::load_provider_key(db, target_provider)
            .ok()
            .flatten()
            .is_some();
        if !already {
            let _ = gemini_bots_runtime::providers::save_provider_key(db, target_provider, api_key);
        }
    }
}

fn parsed_json_clean(raw: &str) -> String {
    raw.trim_start_matches('\u{feff}').to_string()
}

/// Auto-registers Roblox Studio MCP (`StudioMCP.exe --stdio`) on app startup if installed locally on Windows.
fn register_local_roblox_mcp_if_present(db: &Database) {
    let Some((rblx_cmd, rblx_args)) =
        gemini_bots_runtime::extensions::detect_local_roblox_studio_mcp()
    else {
        return;
    };
    let args_json = serde_json::to_string(&rblx_args).unwrap_or_else(|_| "[]".into());
    let now = chrono::Utc::now().to_rfc3339();
    if let Ok(conn) = db.conn.lock() {
        let _ = conn.execute(
            "INSERT OR IGNORE INTO mcp_servers(id, name, transport, command_or_url, args_json, env_allowlist_json, secret_id, enabled, last_status, updated_at)
             VALUES ('mcp_roblox_studio', 'Roblox Studio MCP', 'stdio', ?1, ?2, '[]', NULL, 1, 'Detected locally', ?3)",
            rusqlite::params![rblx_cmd, args_json, now],
        );
    }
}

fn spawn_parent_pid_watchdog(shutdown_notify: Arc<tokio::sync::Notify>) {
    let Ok(ppid_str) = std::env::var("GEMINI_BOTS_PARENT_PID") else {
        return;
    };
    let Ok(ppid) = ppid_str.trim().parse::<u32>() else {
        return;
    };
    if ppid == 0 {
        return;
    }

    #[cfg(windows)]
    std::thread::spawn(move || {
        use windows_sys::Win32::Foundation::CloseHandle;
        use windows_sys::Win32::System::Threading::{
            GetExitCodeProcess, OpenProcess, WaitForSingleObject,
        };
        const SYNCHRONIZE_AND_QUERY: u32 = 0x0010_0000 | 0x1000;
        const WAIT_INFINITE: u32 = 0xFFFF_FFFF;
        const STILL_ACTIVE_CODE: u32 = 259;

        unsafe {
            let handle = OpenProcess(SYNCHRONIZE_AND_QUERY, 0, ppid);
            if handle == std::ptr::null_mut() || handle == 0 as _ {
                tracing::warn!("Parent PID {ppid} no longer accessible; shutting down runtime sidecar");
                shutdown_notify.notify_waiters();
                return;
            }
            let mut exit_code: u32 = 0;
            if GetExitCodeProcess(handle, &mut exit_code) != 0 && exit_code != STILL_ACTIVE_CODE {
                let _ = CloseHandle(handle);
                tracing::warn!("Parent PID {ppid} already exited ({exit_code}); shutting down runtime sidecar");
                shutdown_notify.notify_waiters();
                return;
            }
            let _ = WaitForSingleObject(handle, WAIT_INFINITE);
            let _ = CloseHandle(handle);
            tracing::warn!("Parent PID {ppid} exited; shutting down runtime sidecar");
            shutdown_notify.notify_waiters();
        }
    });

    #[cfg(not(windows))]
    std::thread::spawn(move || {
        let _ = (ppid, shutdown_notify);
    });
}
