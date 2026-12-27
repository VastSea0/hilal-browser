/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/**
 * Asks before something is deleted for good.
 *
 * @param {Window} win The browser window to ask in.
 * @param {...object} texts The ids and arguments of the title, the question and
 *   the button that deletes.
 * @returns {Promise<boolean>}
 */
export async function askToDelete(win, ...texts) {
  const { prompt } = Services;
  const [title, question, button] = await win.document.l10n.formatValues(texts);
  const result = await prompt.asyncConfirmEx(
    win.browsingContext,
    prompt.MODAL_TYPE_INTERNAL_WINDOW,
    title,
    question,
    prompt.BUTTON_POS_0 * prompt.BUTTON_TITLE_IS_STRING +
      prompt.BUTTON_POS_1 * prompt.BUTTON_TITLE_CANCEL +
      prompt.BUTTON_POS_1_DEFAULT,
    button,
    null,
    null,
    null,
    false
  );
  return result.getProperty("buttonNumClicked") == 0;
}
