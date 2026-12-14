// Lets the test scripts import image files the way Vite does (as a URL string).
export async function load(url, context, next) {
  if (/\.(webp|png|jpe?g|svg)$/.test(url)) return { format: 'module', source: `export default ${JSON.stringify(url.split('/').pop())};`, shortCircuit: true };
  return next(url, context);
}
