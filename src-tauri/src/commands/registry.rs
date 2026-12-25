//! The list of every command the frontend can call.
//! Add a new command here (and in its file) so it can be `invoke`d.
macro_rules! all_commands {
    () => {
        tauri::generate_handler![
            // macro engine settings
            commands::macro_commands::toggle_play,
            commands::macro_commands::toggle_record,
            commands::macro_commands::macro_events,
            commands::macro_commands::record_replace,
            commands::macro_commands::set_events,
            commands::settings_commands::get_settings,
            commands::settings_commands::set_settings,
            commands::settings_commands::pause_hotkeys,
            commands::profile_commands::export_profile,
            commands::profile_commands::import_profile,
        ]
    };
}
pub(crate) use all_commands;
