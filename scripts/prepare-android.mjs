import { readFile, writeFile } from 'node:fs/promises';

// API 36 is the stable build target for this project. The generated Tauri activity
// retains enableEdgeToEdge() and the workspace consumes the webview's safe areas.
const app = new URL('../src-tauri/gen/android/app/', import.meta.url);
const gradleFile = new URL('build.gradle.kts', app);
const manifestFile = new URL('src/main/AndroidManifest.xml', app);

const gradle = await readFile(gradleFile, 'utf8');
if (!/\bcompileSdk = \d+/.test(gradle) || !/\btargetSdk = \d+/.test(gradle)) {
  throw new Error('The Tauri Android template changed. Check the SDK settings before building.');
}
await writeFile(gradleFile, gradle.replace(/\b(compileSdk|targetSdk) = \d+/g, '$1 = 36'));

const manifest = await readFile(manifestFile, 'utf8');
const launcher = 'android:name=".MainActivity"';
if (!manifest.includes(launcher)) throw new Error('The Tauri launcher activity is missing.');
if (!manifest.includes('android:windowSoftInputMode')) {
  await writeFile(manifestFile, manifest.replace(launcher, launcher + '\n            android:windowSoftInputMode="adjustResize"'));
}
