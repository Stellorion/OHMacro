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
            commands::macro_commands::playback,
            commands::macro_commands::set_playback,
            commands::macro_commands::stops_only,
            commands::macro_commands::set_stops_only,
        ]
    };
}
pub(crate) use all_commands;
