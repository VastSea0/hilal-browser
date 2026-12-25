//! Material-3-like look: rounded cards, pill buttons, Hilal blue accent.

use eframe::egui::{
    self, Color32, Context, CornerRadius, FontId, Response, RichText, Stroke, TextStyle, Theme, Ui,
};

pub struct Palette {
    pub bg: Color32,
    pub card: Color32,
    pub border: Color32,
    pub text: Color32,
    pub subtle: Color32,
    pub accent: Color32,
    pub on_accent: Color32,
    pub tonal: Color32,
    pub on_tonal: Color32,
    pub error: Color32,
}

const fn rgb(r: u8, g: u8, b: u8) -> Color32 {
    Color32::from_rgb(r, g, b)
}

pub const LIGHT: Palette = Palette {
    bg: rgb(0xF6, 0xF8, 0xFC),
    card: rgb(0xFF, 0xFF, 0xFF),
    border: rgb(0xDD, 0xE3, 0xEE),
    text: rgb(0x1B, 0x1B, 0x1F),
    subtle: rgb(0x5B, 0x60, 0x6B),
    accent: rgb(0x1F, 0x5F, 0xBF),
    on_accent: rgb(0xFF, 0xFF, 0xFF),
    tonal: rgb(0xD8, 0xE6, 0xFF),
    on_tonal: rgb(0x0B, 0x2E, 0x66),
    error: rgb(0xB3, 0x26, 0x1E),
};

pub const DARK: Palette = Palette {
    bg: rgb(0x11, 0x13, 0x18),
    card: rgb(0x1B, 0x1E, 0x25),
    border: rgb(0x2E, 0x33, 0x3E),
    text: rgb(0xE3, 0xE3, 0xE8),
    subtle: rgb(0xA9, 0xAD, 0xB6),
    accent: rgb(0xA8, 0xC7, 0xFA),
    on_accent: rgb(0x06, 0x2E, 0x6F),
    tonal: rgb(0x2B, 0x43, 0x73),
    on_tonal: rgb(0xD6, 0xE3, 0xFF),
    error: rgb(0xF2, 0xB8, 0xB5),
};

pub fn palette(ui: &Ui) -> &'static Palette {
    if ui.visuals().dark_mode {
        &DARK
    } else {
        &LIGHT
    }
}

pub fn install(ctx: &Context) {
    for (theme, p) in [(Theme::Light, &LIGHT), (Theme::Dark, &DARK)] {
        ctx.style_mut_of(theme, |style| {
            style.spacing.item_spacing = egui::vec2(10.0, 10.0);
            style.spacing.button_padding = egui::vec2(14.0, 7.0);
            style.spacing.interact_size.y = 32.0;
            style
                .text_styles
                .insert(TextStyle::Heading, FontId::proportional(22.0));
            style
                .text_styles
                .insert(TextStyle::Body, FontId::proportional(14.5));
            style
                .text_styles
                .insert(TextStyle::Button, FontId::proportional(14.5));
            style
                .text_styles
                .insert(TextStyle::Small, FontId::proportional(12.5));
            style
                .text_styles
                .insert(TextStyle::Monospace, FontId::monospace(12.5));

            let v = &mut style.visuals;
            v.panel_fill = p.bg;
            v.window_fill = p.card;
            v.extreme_bg_color = p.card;
            v.selection.bg_fill = p.tonal;
            v.selection.stroke = Stroke::new(1.0, p.accent);
            v.hyperlink_color = p.accent;
            v.override_text_color = Some(p.text);
            for w in [
                &mut v.widgets.noninteractive,
                &mut v.widgets.inactive,
                &mut v.widgets.hovered,
                &mut v.widgets.active,
                &mut v.widgets.open,
            ] {
                w.corner_radius = CornerRadius::same(10);
                w.fg_stroke.color = p.text;
            }
            v.widgets.noninteractive.bg_stroke = Stroke::new(1.0, p.border);
            v.widgets.inactive.bg_stroke = Stroke::new(1.0, p.border);
            v.widgets.hovered.bg_stroke = Stroke::new(1.0, p.accent);
            v.widgets.active.bg_stroke = Stroke::new(1.5, p.accent);
        });
    }
}

pub fn card<R>(ui: &mut Ui, add: impl FnOnce(&mut Ui) -> R) -> R {
    let p = palette(ui);
    egui::Frame::new()
        .fill(p.card)
        .stroke(Stroke::new(1.0, p.border))
        .corner_radius(12)
        .inner_margin(16)
        .show(ui, |ui| {
            ui.set_width(ui.available_width());
            add(ui)
        })
        .inner
}

#[derive(Clone, Copy, PartialEq)]
pub enum Kind {
    Primary,
    Tonal,
    Outline,
}

pub fn pill(ui: &mut Ui, text: &str, kind: Kind, enabled: bool) -> Response {
    let p = palette(ui);
    let (fill, fg, stroke) = match kind {
        Kind::Primary => (p.accent, p.on_accent, Stroke::NONE),
        Kind::Tonal => (p.tonal, p.on_tonal, Stroke::NONE),
        Kind::Outline => (Color32::TRANSPARENT, p.accent, Stroke::new(1.0, p.border)),
    };
    ui.add_enabled(
        enabled,
        egui::Button::new(RichText::new(text).color(fg).strong())
            .fill(fill)
            .stroke(stroke)
            .corner_radius(20)
            .min_size(egui::vec2(0.0, 38.0)),
    )
}

/// A selectable chip; returns true when clicked.
pub fn chip(ui: &mut Ui, text: &str, selected: bool) -> bool {
    let p = palette(ui);
    let (fill, fg, stroke) = if selected {
        (p.tonal, p.on_tonal, Stroke::new(1.0, p.accent))
    } else {
        (Color32::TRANSPARENT, p.text, Stroke::new(1.0, p.border))
    };
    ui.add(
        egui::Button::new(RichText::new(text).color(fg))
            .fill(fill)
            .stroke(stroke)
            .corner_radius(16)
            .min_size(egui::vec2(0.0, 32.0)),
    )
    .clicked()
}

pub fn subtle(ui: &Ui, text: &str) -> RichText {
    RichText::new(text).color(palette(ui).subtle)
}
