/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#include "LoginDecryptor.h"

#include "ScopedNSSTypes.h"
#include "mozilla/Base64.h"
#include "mozilla/ScopeExit.h"
#include "nsPrintfCString.h"
#include "nsTArray.h"
#include "pk11func.h"
#include "secasn1.h"
#include "secmod.h"
#include "secoid.h"

using namespace mozilla;

namespace hilal {

// What PK11SDR_Encrypt writes. PK11SDR_Decrypt cannot be used, because it only
// looks for the key in the browser's own database.
struct EncryptedString {
  SECItem keyId;
  struct {
    SECItem id;
    SECItem iv;
  } algorithm;
  SECItem data;
};

static const SEC_ASN1Template kAlgorithmTemplate[] = {
    {SEC_ASN1_SEQUENCE, 0, nullptr, sizeof(EncryptedString::algorithm)},
    {SEC_ASN1_OBJECT_ID, 0, nullptr, 0},
    {SEC_ASN1_OCTET_STRING, sizeof(SECItem), nullptr, 0},
    {0, 0, nullptr, 0}};

static const SEC_ASN1Template kEncryptedStringTemplate[] = {
    {SEC_ASN1_SEQUENCE, 0, nullptr, sizeof(EncryptedString)},
    {SEC_ASN1_OCTET_STRING, offsetof(EncryptedString, keyId), nullptr, 0},
    {SEC_ASN1_INLINE, offsetof(EncryptedString, algorithm), kAlgorithmTemplate,
     0},
    {SEC_ASN1_OCTET_STRING, offsetof(EncryptedString, data), nullptr, 0},
    {0, 0, nullptr, 0}};

static bool DecryptString(PK11SymKey* aKeys, const nsACString& aBase64,
                          nsACString& aResult) {
  nsAutoCString der;
  if (NS_FAILED(Base64Decode(aBase64, der))) {
    return false;
  }
  UniquePLArenaPool arena(PORT_NewArena(DER_DEFAULT_CHUNKSIZE));
  if (!arena) {
    return false;
  }
  EncryptedString encrypted = {};
  SECItem item = {siBuffer,
                  reinterpret_cast<unsigned char*>(der.BeginWriting()),
                  static_cast<unsigned int>(der.Length())};
  if (SEC_QuickDERDecodeItem(arena.get(), &encrypted, kEncryptedStringTemplate,
                             &item) != SECSuccess) {
    return false;
  }

  CK_MECHANISM_TYPE mechanism;
  unsigned int ivLength;
  switch (PK11_AlgtagToMechanism(SECOID_FindOIDTag(&encrypted.algorithm.id))) {
    case CKM_AES_CBC:
      mechanism = CKM_AES_CBC_PAD;
      ivLength = 16;
      break;
    case CKM_DES3_CBC:
      mechanism = CKM_DES3_CBC_PAD;
      ivLength = 8;
      break;
    default:
      return false;
  }

  // NSS does not check this with padding.
  if (encrypted.algorithm.iv.len != ivLength) {
    return false;
  }

  for (PK11SymKey* key = aKeys; key; key = PK11_GetNextSymKey(key)) {
    // Both kinds of key have the same id, and only the right one can be used
    // with the mechanism.
    ScopedAutoSECItem id;
    if (PK11_ReadRawAttribute(PK11_TypeSymKey, key, CKA_ID, &id) !=
            SECSuccess ||
        !SECITEM_ItemsAreEqual(&id, &encrypted.keyId)) {
      continue;
    }
    nsTArray<unsigned char> plain;
    plain.SetLength(encrypted.data.len);
    unsigned int length = 0;
    if (PK11_Decrypt(key, mechanism, &encrypted.algorithm.iv, plain.Elements(),
                     &length, plain.Length(), encrypted.data.data,
                     encrypted.data.len) == SECSuccess) {
      aResult.Assign(reinterpret_cast<char*>(plain.Elements()), length);
      return true;
    }
  }
  return false;
}

NS_IMPL_ISUPPORTS(LoginDecryptor, nsIHilalLoginDecryptor)

NS_IMETHODIMP
LoginDecryptor::Decrypt(const nsACString& aFolder, const nsACString& aPassword,
                        const nsTArray<nsCString>& aEncrypted,
                        nsTArray<nsString>& aResult) {
  nsAutoCString folder(aFolder);
#ifdef XP_WIN
  folder.ReplaceChar('\\', '/');
#endif
  // These have a meaning in the text that NSS gets.
  if (folder.FindCharInSet("\"\\<>"_ns) != kNotFound) {
    return NS_ERROR_INVALID_ARG;
  }
  if (!EnsureNSSInitializedChromeOrContent()) {
    return NS_ERROR_FAILURE;
  }

  UniquePK11SlotInfo slot(SECMOD_OpenUserDB(
      nsPrintfCString("configDir=\"sql:%s\" tokenDescription='Imported logins' "
                      "flags=readOnly,noCertDB",
                      folder.get())
          .get()));
  if (!slot) {
    return NS_ERROR_FAILURE;
  }
  auto close = MakeScopeExit([&] { SECMOD_CloseUserDB(slot.get()); });

  if (PK11_NeedLogin(slot.get()) &&
      PK11_CheckUserPassword(slot.get(), PromiseFlatCString(aPassword).get()) !=
          SECSuccess) {
    return NS_ERROR_NOT_AVAILABLE;
  }

  // Frees the whole list.
  UniquePK11SymKey keys(PK11_ListFixedKeysInSlot(slot.get(), nullptr, nullptr));
  for (const auto& encrypted : aEncrypted) {
    nsAutoCString plain;
    nsString* result = aResult.AppendElement();
    if (DecryptString(keys.get(), encrypted, plain)) {
      CopyUTF8toUTF16(plain, *result);
    } else {
      result->SetIsVoid(true);
    }
  }
  return NS_OK;
}

}  // namespace hilal
