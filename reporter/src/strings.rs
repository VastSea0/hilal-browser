//! Every visible string, in English and Turkish.

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Lang {
    En,
    Tr,
}

impl Lang {
    /// The system language, or HILAL_REPORTER_LANG (en or tr) when set.
    pub fn detect() -> Lang {
        let forced = std::env::var("HILAL_REPORTER_LANG").ok();
        match forced.or_else(sys_locale::get_locale) {
            Some(l) if l.to_lowercase().starts_with("tr") => Lang::Tr,
            _ => Lang::En,
        }
    }
}

macro_rules! strings {
    ($($key:ident => ($en:expr, $tr:expr),)*) => {
        #[derive(Clone, Copy, PartialEq, Eq, Debug)]
        pub enum K { $($key),* }

        pub fn t(lang: Lang, key: K) -> &'static str {
            match key { $(K::$key => if lang == Lang::Tr { $tr } else { $en }),* }
        }
    };
}

strings! {
    WindowTitle => ("Hilal Bug Reporter", "Hilal Hata Bildirici"),
    StepDescribe => ("Describe", "Anlat"),
    StepAttach => ("Attach", "Ekle"),
    StepReview => ("Review & send", "Gözden geçir ve gönder"),
    Intro => (
        "Tell us what went wrong. It takes about two minutes.",
        "Neyin ters gittiğini anlat. Yaklaşık iki dakika sürer."
    ),
    CategoryLabel => ("What kind of problem is it?", "Sorun türü nedir?"),
    CatCrash => ("Crash or freeze", "Çökme veya donma"),
    CatStart => ("Will not start / lost data", "Açılmıyor / veri kaybı"),
    CatLooks => ("Looks wrong / glass / theme", "Görünüm / cam efekti / tema"),
    CatTabs => ("Tabs, workspaces, sidebar", "Sekmeler, çalışma alanları, kenar çubuğu"),
    CatSite => ("A website does not work", "Bir web sitesi çalışmıyor"),
    CatSlow => ("Slow or uses a lot of memory", "Yavaş veya çok bellek kullanıyor"),
    CatUpdate => ("Updates or installation", "Güncelleme veya kurulum"),
    CatOther => ("Something else", "Başka bir şey"),
    TitleLabel => ("Short title", "Kısa başlık"),
    TitleHint => (
        "For example: Browser freezes when I open a PDF",
        "Örnek: PDF açınca tarayıcı donuyor"
    ),
    WhatLabel => ("What happened?", "Ne oldu?"),
    WhatHint => (
        "Describe what you saw and what you expected instead.",
        "Ne gördüğünü ve ne olmasını beklediğini anlat."
    ),
    StepsLabel => ("Steps to reproduce", "Nasıl tekrarlanır?"),
    StepsHint => (
        "1. Open ...  2. Click ...  3. See the problem",
        "1. Şunu aç ...  2. Şuna tıkla ...  3. Sorunu gör"
    ),
    FreqLabel => ("How often does it happen?", "Ne sıklıkla oluyor?"),
    FreqEvery => ("Every time", "Her seferinde"),
    FreqSometimes => ("Sometimes", "Ara sıra"),
    FreqOnce => ("Once", "Bir kez"),
    ContactLabel => (
        "Email or username if you want a reply",
        "Yanıt istiyorsan e-posta veya kullanıcı adı"
    ),
    Optional => ("optional", "isteğe bağlı"),
    Required => ("required", "gerekli"),
    NeedTitleAndWhat => (
        "Please add a title and describe what happened to continue.",
        "Devam etmek için lütfen bir başlık yaz ve ne olduğunu anlat."
    ),
    AttachIntro => (
        "A picture often explains more than words. This step is optional.",
        "Bir resim çoğu zaman sözcüklerden fazlasını anlatır. Bu adım isteğe bağlıdır."
    ),
    AddFiles => ("Add files", "Dosya ekle"),
    PasteImage => ("Paste image from clipboard", "Panodan resim yapıştır"),
    DropHint => (
        "You can also drag and drop files onto this window.",
        "Dosyaları bu pencereye sürükleyip bırakabilirsin."
    ),
    ShotHintWindows => (
        "To take a screenshot, press Win+Shift+S, then use the paste button above.",
        "Ekran görüntüsü almak için Win+Shift+S tuşlarına bas, sonra yukarıdaki yapıştır düğmesini kullan."
    ),
    ShotHintMac => (
        "To take a screenshot, press Cmd+Shift+4 (add Ctrl to copy it), then use the paste button above.",
        "Ekran görüntüsü almak için Cmd+Shift+4 tuşlarına bas (panoya kopyalamak için Ctrl de ekle), sonra yukarıdaki yapıştır düğmesini kullan."
    ),
    ShotHintLinux => (
        "To take a screenshot, press PrtSc, then use the paste button above.",
        "Ekran görüntüsü almak için PrtSc tuşuna bas, sonra yukarıdaki yapıştır düğmesini kullan."
    ),
    Limits => (
        "Up to 10 files and 25 MB in total. Large images are shrunk automatically.",
        "En fazla 10 dosya ve toplam 25 MB. Büyük resimler otomatik küçültülür."
    ),
    NoAttachments => ("Nothing attached yet.", "Henüz bir şey eklenmedi."),
    Remove => ("Remove", "Kaldır"),
    ClipboardNoImage => (
        "There is no image on the clipboard.",
        "Panoda resim yok."
    ),
    TooManyFiles => ("You can attach at most 10 files.", "En fazla 10 dosya ekleyebilirsin."),
    TooBig => (
        "The attachments would exceed 25 MB in total.",
        "Ekler toplamda 25 MB'ı aşıyor."
    ),
    Collecting => (
        "Collecting diagnostics...",
        "Tanılama bilgileri toplanıyor..."
    ),
    DiagHeading => ("What will be sent", "Neler gönderilecek"),
    DiagIntro => (
        "Untick anything you do not want to share.",
        "Paylaşmak istemediklerinin işaretini kaldır."
    ),
    ShowDetails => ("Show details", "Ayrıntıları göster"),
    HideDetails => ("Hide details", "Ayrıntıları gizle"),
    SecSystem => ("System", "Sistem"),
    SecInstalls => ("Hilal installations", "Hilal kurulumları"),
    SecProfiles => ("Profiles", "Profiller"),
    SecCrashes => ("Recent crashes", "Son çökmeler"),
    IncludeDump => (
        "Include the newest crash dump (.dmp)",
        "En son çökme dökümünü ekle (.dmp)"
    ),
    DumpNote => (
        "A dump can contain fragments of memory. Only tick this if you are comfortable with that.",
        "Döküm bellekten parçalar içerebilir. Yalnızca bununla rahatsan işaretle."
    ),
    Privacy => (
        "Never collected: browsing history, bookmarks, cookies, passwords, form data, open pages, or any file you did not attach.",
        "Asla toplanmayanlar: gezinti geçmişi, yer imleri, çerezler, parolalar, form verileri, açık sayfalar ve senin eklemediğin hiçbir dosya."
    ),
    SendHeading => ("Send the report", "Raporu gönder"),
    SendTeam => ("Send to the Hilal team", "Hilal ekibine gönder"),
    SendTeamHint => (
        "Uploaded encrypted. Only the Hilal maintainers can read it.",
        "Şifreli yüklenir. Yalnızca Hilal geliştiricileri okuyabilir."
    ),
    TooLargeUpload => (
        "This report is larger than 4 MB, so it cannot be uploaded. Save it as a file and send it another way.",
        "Bu rapor 4 MB'tan büyük, bu yüzden yüklenemez. Dosya olarak kaydedip başka bir yolla gönder."
    ),
    Sending => ("Sending...", "Gönderiliyor..."),
    SentOk => ("Report sent. Your report ID:", "Rapor gönderildi. Rapor kimliğin:"),
    CopyId => ("Copy ID", "Kimliği kopyala"),
    UploadFailed => ("Could not send the report:", "Rapor gönderilemedi:"),
    UseFileInstead => (
        "You can still save the report as a file and send it another way.",
        "Raporu yine de dosya olarak kaydedip başka bir yolla gönderebilirsin."
    ),
    OtherWays => ("Or send it another way", "Ya da başka bir yolla gönder"),
    SaveFile => ("Save as file", "Dosya olarak kaydet"),
    SavedTo => ("Saved to", "Kaydedildi:"),
    ShowInFolder => ("Show in folder", "Klasörde göster"),
    SaveFailed => ("Could not save the report:", "Rapor kaydedilemedi:"),
    Email => ("Email", "E-posta"),
    WhatsApp => ("WhatsApp", "WhatsApp"),
    Discord => ("Discord", "Discord"),
    XPost => ("X", "X"),
    Reddit => ("Reddit", "Reddit"),
    GithubIssue => ("GitHub issue", "GitHub sorunu"),
    AttachSavedFile => (
        "Attach the saved file to your message where the platform allows it.",
        "Platform izin veriyorsa kaydedilen dosyayı iletine ekle."
    ),
    SummaryCopied => (
        "A summary was copied to the clipboard. Paste it into your message.",
        "Özet panoya kopyalandı. İletine yapıştır."
    ),
    OpenFailed => ("Could not open the link:", "Bağlantı açılamadı:"),
    Back => ("Back", "Geri"),
    Next => ("Next", "İleri"),
}
