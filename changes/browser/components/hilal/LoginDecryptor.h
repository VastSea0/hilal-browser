/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#ifndef hilal_LoginDecryptor_h
#define hilal_LoginDecryptor_h

#include "nsIHilalLoginDecryptor.h"

namespace hilal {

class LoginDecryptor final : public nsIHilalLoginDecryptor {
 public:
  NS_DECL_ISUPPORTS
  NS_DECL_NSIHILALLOGINDECRYPTOR

 private:
  ~LoginDecryptor() = default;
};

}  // namespace hilal

#endif  // hilal_LoginDecryptor_h
