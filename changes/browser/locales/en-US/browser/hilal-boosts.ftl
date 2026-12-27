# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

## The button in the address bar

hilal-boosts-button =
    .label = Boost this site
    .tooltiptext = { hilal-boosts-button.label }
# Variables:
#   $site (String) - The domain of the open page, such as example.com
hilal-boosts-of-site = Boosts for { $site }
# Shown below the name of a Boost.
hilal-boosts-only-dark =
    .description = Only in dark mode
hilal-boosts-edit =
    .title = Edit Boost
    .aria-label = { hilal-boosts-edit.title }
hilal-boosts-new = New Boost

## The card in which a Boost is changed

hilal-boost-editor =
    .aria-label = Edit Boost
# Variables:
#   $number (Number) - 1 for the first Boost of a site, 2 for the second one, ...
hilal-boost-new-name =
    { $number ->
        [1] My Boost
       *[other] My Boost { $number }
    }
hilal-boost-name =
    .title = Name
    .aria-label = { hilal-boost-name.title }
hilal-boost-shuffle =
    .title = Shuffle
    .aria-label = { hilal-boost-shuffle.title }
hilal-boost-more =
    .title = More
    .aria-label = { hilal-boost-more.title }
hilal-boost-close =
    .title = Close
    .aria-label = { hilal-boost-close.title }
hilal-boost-back =
    .title = Back
    .aria-label = { hilal-boost-back.title }

hilal-boost-reset =
    .label = Reset
    .accesskey = R
hilal-boost-import =
    .label = Import…
    .accesskey = I
hilal-boost-export =
    .label = Export…
    .accesskey = E
hilal-boost-delete =
    .label = Delete…
    .accesskey = D

hilal-boost-colors =
    .label = Colors
hilal-boost-hue =
    .aria-label = Color
hilal-boost-vividness =
    .aria-label = Vividness
hilal-boost-light-hue =
    .aria-label = Color of light areas
hilal-boost-strength = Strength
hilal-boost-brightness = Brightness
hilal-boost-match-browser =
    .label = Use the browser’s accent color
hilal-boost-color-browser =
    .label = Color the browser, too
hilal-boost-invert =
    .label = Smart invert
    .description = Swaps light and dark. Pictures stay as they are.

hilal-boost-text = Text
hilal-boost-font =
    .aria-label = Font
hilal-boost-font-of-site = Fonts of the site
hilal-boost-font-of-system = System font
hilal-boost-size = Size
hilal-boost-case-none =
    .title = Letters as they are
hilal-boost-case-capitalize =
    .title = First letters in upper case
hilal-boost-case-uppercase =
    .title = Upper case
hilal-boost-case-lowercase =
    .title = Lower case

# A button. While it is pressed, the user can click on parts of the page.
hilal-boost-pick = Pick
# Hides parts of the page.
hilal-boost-zap = Zap
hilal-boost-zap-hint = Hides what you click. Hold Shift to hide everything like it, and press Esc to stop.
# Hides the rest of the page.
hilal-boost-focus = Focus
hilal-boost-focus-hint = Shows only what you click.
# A button with the name of an element that has been picked
hilal-boost-unpick =
    .title = Undo
hilal-boost-css = Custom CSS
hilal-boost-edit-css = Edit
hilal-boost-insert-selector = Pick an element
hilal-boost-inspector = Inspector
hilal-boost-only-dark =
    .label = Only in dark mode

hilal-boost-delete-title = Delete Boost?
# Variables:
#   $name (String) - The name of the Boost
hilal-boost-delete-question = “{ $name }” will be gone for good.
hilal-boost-delete-button = Delete
hilal-boost-import-title = Import a Boost
hilal-boost-export-title = Export Boost
hilal-boost-import-failed = There is no Boost in this file

## Sharing Boosts

hilal-boost-share = Share
hilal-boost-share-picture =
    .label = Show this picture of the page
hilal-boost-share-author =
    .placeholder = Your name (optional)
    .aria-label = { hilal-boost-share-author.placeholder }
hilal-boost-share-hint = Anyone with the link can see and use this Boost. It can’t be changed or deleted later.
hilal-boost-copy-link = Copy link
hilal-boost-link-copied = Link copied
hilal-boost-share-failed = Couldn’t share this Boost. Try again later.

# Variables:
#   $name (String) - The name of a Boost that somebody shared
#   $site (String) - The domain that it is for, such as example.com
hilal-shared-boost = Add { $name } for { $site }?
hilal-shared-boost-hint = Boosts only change how a site looks.
hilal-shared-boost-get =
    .label = Get Boost
    .accesskey = G
hilal-shared-boost-not-now =
    .label = Not now
    .accesskey = N
hilal-shared-boost-failed = Couldn’t load this shared Boost
