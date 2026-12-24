# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at http://mozilla.org/MPL/2.0/.

hilal-boost-edit-rename = 
    .label = Rename Boost
hilal-boost-edit-shuffle = 
    .label = Shuffle Vibes
hilal-boost-edit-reset = 
    .label = Reset All Edits
hilal-boost-edit-delete = 
    .label = Delete Boost
hilal-boost-size = Size
hilal-boost-case = Case
hilal-boost-zap = Zap
hilal-boost-code = Code
hilal-boost-share = Share
hilal-boost-share-nothing-toast = Make a change to the Boost before sharing it

hilal-boost-share-dialog =
    .buttonlabelaccept = Share Boost
    .buttonlabelcancel = Close
hilal-boost-share-name-input =
    .placeholder = My Boost
hilal-boost-share-shared-by = by
hilal-boost-share-author-input =
    .placeholder = Anonymous
hilal-boost-share-scribble-text = No great work of art is complete without a signature, so scribble your name, write a poem or draw something
hilal-boost-share-hide-screenshot =
    .label = Hide screenshot
hilal-boost-share-info =
    .tooltiptext = About sharing
    .aria-label = About sharing
hilal-boost-share-info-text = Double-check this info because you won’t be able to edit a shared Boost. Anyone with the link can install it, and any updates you make only apply to your own version.

hilal-boost-share-pane-sign =
    .tooltiptext = Add a signature
    .aria-label = Add a signature
hilal-boost-share-pane-screenshot-menu =
    .tooltiptext = Screenshot options
    .aria-label = Screenshot options
hilal-boost-share-pane-done =
    .tooltiptext = Done signing
    .aria-label = Done signing
hilal-boost-share-pane-back =
    .tooltiptext = Back to the screenshot
    .aria-label = Back to the screenshot
hilal-boost-share-pane-clear =
    .tooltiptext = Clear the signature
    .aria-label = Clear the signature
hilal-boost-shared-animation-copied-link = Copied Link

hilal-boost-receive-dialog =
    .buttonlabelaccept = Get Boost
    .buttonlabelcancel = Close
hilal-boost-receive-made-for = Made for
hilal-boost-receive-by = by
hilal-boost-receive-info =
    .tooltiptext = About this Boost
hilal-boost-receive-info-text = Boost creator names are not verified. Boosts can change how a page looks using CSS and visual filters. They can’t run code or send your data anywhere. This Boost will only run on { $domain }.
hilal-boost-receive-title = Add this Boost to Hilal?
# The span carries the Boost icon in front of the word.
hilal-boost-receive-description = Try it on! You can turn it off any time from the <span data-l10n-name="library">Boost</span> button in the address bar.
hilal-boost-received-toast = Boost added!
hilal-boost-receive-error-toast = Couldn’t load this shared Boost
hilal-boost-back = Back
hilal-boost-shuffle =
    .tooltiptext = Shuffle Boost Settings
hilal-boost-magic-theme =
    .tooltiptext = Match the Workspace Color
hilal-boost-invert =
    .tooltiptext = Smart Invert Colors
hilal-boost-controls =
    .tooltiptext = Advanced Color Controls
hilal-boost-disable =
    .tooltiptext = Disable Color Adjustments
hilal-boost-css-picker =
    .tooltiptext = Pick Selector
hilal-boost-css-inspector =
    .tooltiptext = Open Inspector
hilal-boost-color-contrast = Contrast
hilal-boost-color-brightness = Brightness
hilal-boost-color-original-saturation = Original Saturation
hilal-add-zap-helper = Click elements on the page to <b>Zap</b> them
hilal-remove-zap-helper = ← Click to Unzap
hilal-select-this = Insert selector for this
hilal-select-related = Insert selector for related
hilal-select-cancel = Cancel
hilal-zap-this = Zap this
hilal-zap-related = Zap all related elements
hilal-zap-cancel = Cancel
hilal-zap-done = Done
hilal-boost-focus = Focus
hilal-unzap-tooltip = 
    {
        $elementCount -> 
            [0] No elements zapped
            [1] { $elementCount } element zapped
            *[other] { $elementCount } elements zapped
    }
hilal-boost-save =
    .label = Export Boost
hilal-boost-load =
    .label = Import Boost
hilal-panel-ui-boosts-exported-message = Boost exported!
hilal-boost-rename-boost-prompt = Rename Boost?
## Address bar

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
hilal-boost-share-error-toast = Couldn’t share this Boost. Try again later.

hilal-boost-night-only =
    .label = Only in Dark Mode
hilal-boost-night-only-toast = This Boost will apply when Hilal is in dark mode

## Editor

hilal-boost-close-button =
    .title = Close
    .aria-label = Close
hilal-boost-shuffle-button =
    .title = Shuffle
    .aria-label = Shuffle
hilal-boost-back-button =
    .title = Back
    .aria-label = Back
hilal-boost-colors-title = Colors
hilal-boost-colors-switch =
    .title = Change this site’s colors
    .aria-label = Change this site’s colors
hilal-boost-invert-label = Invert
hilal-boost-theme-label = Theme
hilal-boost-tint-browser-label = Color the browser
hilal-boost-tint-browser-desc = Hilal takes this boost’s color while the site is open.
hilal-boost-adjust-label = Adjust
hilal-boost-text-title = Text
hilal-boost-size-down =
    .title = Smaller text
    .aria-label = Smaller text
hilal-boost-size-up =
    .title = Larger text
    .aria-label = Larger text
hilal-boost-case-none =
    .title = Original case
    .aria-label = Original case
hilal-boost-case-capitalize =
    .title = Capitalize Each Word
    .aria-label = Capitalize each word
hilal-boost-case-uppercase =
    .title = UPPERCASE
    .aria-label = Uppercase
hilal-boost-case-lowercase =
    .title = lowercase
    .aria-label = Lowercase
hilal-boost-zap-tile =
    .title = Hide parts of the page
hilal-boost-focus-tile =
    .title = Keep only the parts you pick
hilal-boost-code-label = Custom CSS
hilal-boost-code-tile =
    .title = Write your own styles
hilal-boost-css-picker-label = Pick element
hilal-boost-css-inspector-label = Inspector
hilal-boost-invert-button =
    .title = Turn light pages dark and dark pages light
hilal-boost-theme-button =
    .title = Follow the workspace color
hilal-boost-adjust-button =
    .title = Contrast, brightness and saturation
hilal-boost-tint-browser-row =
    .title = Hilal takes this boost’s color while the site is open.
hilal-boost-size-group =
    .aria-label = Text size
hilal-boost-case-group =
    .aria-label = Text case
