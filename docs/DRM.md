# Protected video (DRM)

Some streaming sites only play with a content decryption module (CDM). Hilal
uses the same modules as Firefox, but it has no paid license from Google, so
what plays depends on the system:

| System | Module | What to expect |
|---|---|---|
| Linux | Widevine | Plays. There is no license check on Linux. |
| Windows | PlayReady, which is part of Windows, and Widevine | Sites that accept PlayReady play. Sites that insist on a licensed Widevine do not. |
| macOS | Widevine | Sites that insist on a licensed Widevine, such as Netflix, Spotify and Disney+, do not play. |
| Android | The one of the device | Plays once you allow it for the site. |

On a computer, Hilal downloads Widevine shortly after its first start.

To switch protected video off, open **Settings > Tabs and browsing** and clear
**Play DRM-controlled content** (`media.eme.enabled`). When a site needs it
later, a bar above the page offers to switch it on again. It does not play at the
Maximum protection level, which turns JavaScript off.

Firefox uses PlayReady only on the sites of a list. Hilal allows it everywhere
except on the sites that Mozilla blocks
(`media.eme.mfcdm.origin-filter.enabled = 3`).
