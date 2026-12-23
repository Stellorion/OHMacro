//! The list of every command the frontend can call.
//! Add a new command here (and in its file) so it can be `invoke`d.
macro_rules! all_commands {
    () => {
        tauri::generate_handler![
            // macro engine settings
            commands::macro_cmd::toggle_macro,
            commands::macro_cmd::toggle_record,
            commands::macro_cmd::macro_events,
        ]
    };
}
pub(crate) use all_commands;
