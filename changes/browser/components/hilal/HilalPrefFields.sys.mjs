/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

const { prefs } = Services;

/**
 * Form fields for prefs: a field has the name of its pref. Booleans have a
 * moz-toggle, choices have radio buttons with the possible values, and other
 * numbers an input of their own.
 */
export const HilalPrefFields = {
  /** @param {string} name */
  read(name) {
    switch (prefs.getPrefType(name)) {
      case prefs.PREF_BOOL:
        return prefs.getBoolPref(name);
      case prefs.PREF_INT:
        return prefs.getIntPref(name);
      default:
        return prefs.getStringPref(name);
    }
  },

  /**
   * @param {string} name
   * @param {boolean|number|string} value A number may be written as a string.
   */
  write(name, value) {
    switch (prefs.getPrefType(name)) {
      case prefs.PREF_BOOL:
        prefs.setBoolPref(name, value);
        break;
      case prefs.PREF_INT:
        prefs.setIntPref(name, value);
        break;
      default:
        prefs.setStringPref(name, value);
    }
  },

  /** @param {Element} form All fields for prefs in it, whose names have dots */
  in(form) {
    return form.querySelectorAll("[name*='.']");
  },

  /** @param {Element} form Its fields are set to what their prefs are. */
  show(form) {
    for (const field of this.in(form)) {
      const value = this.read(field.name);
      if (field.type == "radio") {
        field.checked = field.value == value;
      } else if (typeof value == "boolean") {
        field.pressed = value;
      } else {
        field.value = value;
      }
    }
  },

  /** @param {Element} field One that the user has changed. */
  save({ name, value, pressed }) {
    this.write(name, pressed ?? value);
  },
};
