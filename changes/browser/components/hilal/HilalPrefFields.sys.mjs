/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const { prefs } = Services;

/**
 * Form fields for prefs: a field has the name of its pref. Numbers have an
 * input of their own, booleans a moz-toggle, and strings radio buttons with the
 * possible values.
 */
export const HilalPrefFields = {
  /** @param {Element} form Its fields are set to what their prefs are. */
  show(form) {
    for (const field of form.querySelectorAll("[name^='hilal.']")) {
      const { name } = field;
      switch (prefs.getPrefType(name)) {
        case prefs.PREF_BOOL:
          field.pressed = prefs.getBoolPref(name);
          break;
        case prefs.PREF_INT:
          field.value = prefs.getIntPref(name);
          break;
        default:
          field.checked = field.value == prefs.getStringPref(name);
      }
    }
  },

  /** @param {Element} field One that the user has changed. */
  save({ name, value, pressed }) {
    switch (prefs.getPrefType(name)) {
      case prefs.PREF_BOOL:
        prefs.setBoolPref(name, pressed);
        break;
      case prefs.PREF_INT:
        prefs.setIntPref(name, value);
        break;
      default:
        prefs.setStringPref(name, value);
    }
  },
};
