use std::process::Command;

#[tauri::command]
fn get_printers() -> Result<Vec<String>, String> {
    #[cfg(target_os = "windows")]
    {
        let output = Command::new("powershell.exe")
            .args(["-NoProfile", "-NonInteractive", "-Command", "Get-Printer | Select-Object -ExpandProperty Name"])
            .output()
            .map_err(|error| format!("Could not query Windows printers: {error}"))?;
        if !output.status.success() {
            return Err(String::from_utf8_lossy(&output.stderr).trim().to_string());
        }
        let printers = String::from_utf8_lossy(&output.stdout)
            .lines()
            .map(str::trim)
            .filter(|name| !name.is_empty())
            .map(ToOwned::to_owned)
            .collect();
        return Ok(printers);
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = Command::new("true");
        Err("Printer discovery is available in the Windows desktop app.".to_string())
    }
}

#[tauri::command]
fn get_default_printer() -> Result<Option<String>, String> {
    #[cfg(target_os = "windows")]
    {
        let output = Command::new("powershell.exe")
            .args(["-NoProfile", "-NonInteractive", "-Command", "(Get-CimInstance Win32_Printer | Where-Object { $_.Default } | Select-Object -First 1 -ExpandProperty Name)"])
            .output()
            .map_err(|error| format!("Could not query the default printer: {error}"))?;
        if !output.status.success() {
            return Err(String::from_utf8_lossy(&output.stderr).trim().to_string());
        }
        let name = String::from_utf8_lossy(&output.stdout).trim().to_string();
        return Ok(if name.is_empty() { None } else { Some(name) });
    }
    #[cfg(not(target_os = "windows"))]
    {
        Ok(None)
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![get_printers, get_default_printer])
        .run(tauri::generate_context!())
        .expect("error while running Aditya Smart Studio");
}
