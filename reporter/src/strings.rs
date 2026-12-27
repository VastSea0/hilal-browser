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
    StepDescribe => ("Describe", "Sorun"),
    StepAttach => ("Attach", "Ekler"),
    StepReview => ("Review & send", "Gönder"),
    Intro => (
        "Tell us what went wrong. It takes about two minutes.",
        "Neyin ters gittiğini anlatın. Yaklaşık iki dakika sürer."
    ),
    CategoryLabel => ("What kind of problem is it?", "Ne tür bir sorun?"),
    CatCrash => ("Crash or freeze", "Çökme veya donma"),
    CatStart => ("Doesn’t start / lost data", "Açılmıyor / veri kaybı"),
    CatLooks => ("Looks wrong / glass / theme", "Görünüm / cam efekti / tema"),
    CatTabs => ("Tabs, workspaces, sidebar", "Sekmeler, çalışma alanları, kenar çubuğu"),
    CatSite => ("A website doesn’t work", "Bir web sitesi çalışmıyor"),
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
        "Ne gördüğünüzü ve ne olmasını beklediğinizi yazın."
    ),
    StepsLabel => ("Steps to reproduce", "Nasıl tekrarlanır?"),
    StepsHint => (
        "1. Open …  2. Click …  3. See the problem",
        "1. Şunu açın …  2. Şuna tıklayın …  3. Sorunu görün"
    ),
    FreqLabel => ("How often does it happen?", "Ne sıklıkla oluyor?"),
    FreqEvery => ("Every time", "Her seferinde"),
    FreqSometimes => ("Sometimes", "Ara sıra"),
    FreqOnce => ("Once", "Bir kez"),
    ContactLabel => (
        "Email or username if you want a reply",
        "Yanıt istiyorsanız e-posta adresiniz veya kullanıcı adınız"
    ),
    Optional => ("optional", "isteğe bağlı"),
    Required => ("required", "gerekli"),
    NeedTitleAndWhat => (
        "To go on, add a title and say what happened.",
        "Devam etmek için bir başlık yazın ve ne olduğunu anlatın."
    ),
    AttachIntro => (
        "A picture often explains more than words. This step is optional.",
        "Bir resim çoğu zaman sözlerden fazlasını anlatır. Bu adım isteğe bağlıdır."
    ),
    AddFiles => ("Add files", "Dosya ekle"),
    PasteImage => ("Paste image from clipboard", "Panodan resim yapıştır"),
    DropHint => (
        "You can also drag and drop files onto this window.",
        "Dosyaları bu pencereye sürükleyip bırakabilirsiniz."
    ),
    ShotHintWindows => (
        "To take a screenshot, press Win+Shift+S, then use the paste button above.",
        "Ekran görüntüsü almak için Win+Shift+S tuşlarına basın, sonra yukarıdaki yapıştırma düğmesini kullanın."
    ),
    ShotHintMac => (
        "To copy a screenshot, press Ctrl+Cmd+Shift+4, then use the paste button above.",
        "Ekran görüntüsünü kopyalamak için Ctrl+Cmd+Shift+4 tuşlarına basın, sonra yukarıdaki yapıştırma düğmesini kullanın."
    ),
    ShotHintLinux => (
        "To take a screenshot, press PrtSc, then use the paste button above.",
        "Ekran görüntüsü almak için PrtSc tuşuna basın, sonra yukarıdaki yapıştırma düğmesini kullanın."
    ),
    Limits => (
        "Up to 10 files and 25 MB in total. Large pictures are made smaller.",
        "En fazla 10 dosya ve toplam 25 MB. Büyük resimler küçültülür."
    ),
    NoAttachments => ("Nothing attached yet.", "Henüz bir şey eklenmedi."),
    Remove => ("Remove", "Kaldır"),
    ClipboardNoImage => (
        "There is no image on the clipboard.",
        "Panoda resim yok."
    ),
    TooManyFiles => ("You can attach at most 10 files.", "En fazla 10 dosya ekleyebilirsiniz."),
    TooBig => (
        "All files together can have at most 25 MB.",
        "Dosyaların toplamı en fazla 25 MB olabilir."
    ),
    Collecting => (
        "Looking at your Hilal and your system…",
        "Hilal’inize ve sisteminize bakılıyor…"
    ),
    DiagHeading => ("What will be sent", "Neler gönderilecek"),
    DiagIntro => (
        "Untick what you don’t want to share.",
        "Paylaşmak istemediklerinizin işaretini kaldırın."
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
        "A dump can contain parts of open pages. Tick this only if that is fine for you.",
        "Döküm, açık sayfalardan parçalar içerebilir. Yalnızca sizin için sorun değilse işaretleyin."
    ),
    Privacy => (
        "The report never contains your history, bookmarks, cookies, passwords, open pages or files that you did not attach.",
        "Rapora geçmişiniz, yer imleriniz, çerezleriniz, parolalarınız, açık sayfalarınız ve sizin eklemediğiniz dosyalar girmez."
    ),
    SendHeading => ("Send the report", "Raporu gönder"),
    SendTeam => ("Send to the Hilal team", "Hilal ekibine gönder"),
    SendTeamHint => (
        "It is encrypted on your computer, and only Hilal’s maintainer can read it.",
        "Bilgisayarınızda şifrelenir ve yalnızca Hilal’in geliştiricisi okuyabilir."
    ),
    TooLargeUpload => (
        "This report is larger than 4 MB, which is too much for this way. Save it as a file and send it another way.",
        "Bu rapor 4 MB’tan büyük olduğu için bu yolla gönderilemez. Dosya olarak kaydedip başka bir yolla gönderin."
    ),
    Sending => ("Sending…", "Gönderiliyor…"),
    SentOk => ("Report sent. Your report ID:", "Rapor gönderildi. Rapor kimliğiniz:"),
    CopyId => ("Copy ID", "Kimliği kopyala"),
    UploadFailed => ("The report was not sent:", "Rapor gönderilemedi:"),
    UseFileInstead => (
        "You can still save the report as a file and send it another way.",
        "Raporu yine de dosya olarak kaydedip başka bir yolla gönderebilirsiniz."
    ),
    OtherWays => ("Or send it another way", "Ya da başka bir yolla gönderin"),
    SaveFile => ("Save as file", "Dosya olarak kaydet"),
    SavedTo => ("Saved to", "Kaydedildi:"),
    ShowInFolder => ("Show in folder", "Klasörde göster"),
    SaveFailed => ("The report was not saved:", "Rapor kaydedilemedi:"),
    Email => ("Email", "E-posta"),
    Discord => ("Discord", "Discord"),
    XPost => ("X", "X"),
    Reddit => ("Reddit", "Reddit"),
    GithubIssue => ("GitHub issue", "GitHub sorunu"),
    AttachSavedFile => (
        "Attach the saved file to your message if the site lets you.",
        "Site izin veriyorsa kaydedilen dosyayı iletinize ekleyin."
    ),
    SummaryCopied => (
        "A summary was copied to the clipboard. Paste it into your message.",
        "Özet panoya kopyalandı. İletinize yapıştırın."
    ),
    OpenFailed => ("The link did not open:", "Bağlantı açılamadı:"),
    Back => ("Back", "Geri"),
    Next => ("Next", "İleri"),
}
