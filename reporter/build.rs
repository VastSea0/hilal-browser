// Gives the Windows executable Hilal's icon in Explorer and the taskbar.
fn main() {
    println!("cargo:rerun-if-changed=build.rs");
    #[cfg(windows)]
    {
        let icon = "../changes/browser/branding/hilal/firefox.ico";
        println!("cargo:rerun-if-changed={icon}");
        let mut res = winresource::WindowsResource::new();
        res.set_icon(icon)
            .set("ProductName", "Hilal Bug Reporter")
            .set("FileDescription", "Hilal Bug Reporter");
        res.compile().expect("could not embed the Windows icon");
    }
}
