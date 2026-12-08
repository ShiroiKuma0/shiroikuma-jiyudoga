// shiroikuma: the phone's WebView (com.huawei.webview 114) does not know the logical
// `overflow-block` / `overflow-inline` properties — Chromium has them from 135 — and drops the
// declaration, so every scrolling box upstream's stylelint now writes that way stops scrolling.
// The app is horizontal-tb in every language it carries, so the physical properties mean the
// same. Declarations only: the `(overflow-block: …)` media feature is left alone.
module.exports = function (source) {
  return source.replaceAll(/(^|[\s;{])overflow-(block|inline)(\s*:)/g,
    (_, before, axis, colon) => `${before}overflow-${axis === 'block' ? 'y' : 'x'}${colon}`)
}
