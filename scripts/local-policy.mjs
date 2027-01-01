// The preview server speaks plain http on 127.0.0.1. Safari applies upgrade-insecure-requests to
// loopback too (WebKit bug 250776), so styles and scripts fail to load there. These drop that one
// directive from what the preview serves. The built files and deploy configs are not touched.

/** @param {string} policy */
export const forLoopbackPolicy = (policy) =>
  policy
    .split(';')
    .filter((directive) => directive.trim() !== 'upgrade-insecure-requests')
    .join(';');

/** @param {string} html */
export const forLoopbackHtml = (html) =>
  html.replace(
    /(<meta http-equiv="content-security-policy" content=")([^"]*)/g,
    (_, tag, policy) => tag + forLoopbackPolicy(policy),
  );
