// The first page picks a language on the server. Doing it in the browser made
// Google treat / and /en/ as the same page and leave /en/ out of its index.
// Only the visitor's first language counts: Netlify's own Language redirects
// match any listed language, which sends Korean browsers that also list
// English to /en/.
export default (request) => {
  const first = (request.headers.get("accept-language") || "").trim().toLowerCase();
  const url = new URL(request.url);
  url.pathname = /^en\b/.test(first) ? "/en/" : "/ko/";
  return new Response(null, {
    status: 302,
    headers: { Location: url.href, Vary: "Accept-Language", "Cache-Control": "no-store" },
  });
};

export const config = { path: "/" };
