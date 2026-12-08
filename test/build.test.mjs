import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('../', import.meta.url));

async function withFixture(callback) {
  const directory = mkdtempSync(join(tmpdir(), 'ectoplasm-build-test-'));
  try {
    for (const path of ['src', 'scripts', 'package.json', 'package-lock.json']) {
      cpSync(join(root, path), join(directory, path), { recursive: true });
    }
    mkdirSync(join(directory, '.generated'));
    cpSync(join(root, '.generated/brand.css'), join(directory, '.generated/brand.css'));
    // Reuse installed dependencies without installing or changing the real project.
    symlinkSync(join(root, 'node_modules'), join(directory, 'node_modules'), 'junction');
    await callback(directory);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

function run(directory, ...args) {
  const result = spawnSync(process.execPath, [join(directory, 'scripts/build.mjs'), ...args], {
    cwd: directory,
    encoding: 'utf8',
    timeout: 15000,
  });
  assert.ifError(result.error);
  return result;
}

function contents(directory, path) {
  return readFileSync(join(directory, path), 'utf8');
}

function outputs(directory) {
  return ['Ectoplasm.theme.css', 'dist/Ectoplasm.css'].map(path => ({
    path,
    contents: contents(directory, path),
    modified: statSync(join(directory, path)).mtimeMs,
  }));
}

async function waitFor(predicate, child, output) {
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    if (predicate()) return;
    assert.equal(child.exitCode, null, `Watcher exited early: ${output()}`);
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  assert.fail(`Timed out waiting for watcher: ${output()}`);
}

async function stop(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  const closed = new Promise(resolve => child.once('close', resolve));
  child.kill();
  await closed;
}

test('build preserves line comments without changing strings, URLs, or disabled declarations', async () => {
  await withFixture(directory => {
    const configuration = join(directory, 'src/abstracts/_configuration.scss');
    writeFileSync(configuration, `${readFileSync(configuration, 'utf8')}
// Literal #{not-a-variable} and */ stay comments
:root {
    --comment-test: "https://example.com/a//b"; // Inline note
    --url-test: url(https://example.com/image.png);


    /* Existing // block comment */
    // --disabled-test: red;
}
`);
    const result = run(directory);
    assert.equal(result.status, 0, result.stderr);
    for (const file of ['Ectoplasm.theme.css', 'dist/Ectoplasm.css']) {
      const css = contents(directory, file);
      assert.ok(css.includes('/* Literal #{not-a-variable} and * / stay comments */'));
      assert.ok(css.includes('/* Inline note */'));
      assert.ok(css.includes('/* Existing // block comment */'));
      assert.match(css, /--url-test: url\(https:\/\/example.com\/image.png\);\n\n\n  \/\* Existing/);
      assert.ok(css.includes('/* --disabled-test: red; */'));
      assert.ok(css.includes('"https://example.com/a//b"'));
      assert.ok(css.includes('url(https://example.com/image.png)'));
      assert.ok(!css.includes('ECTOPLASM_LINE_COMMENT_'));
      assert.ok(!css.includes('ECTOPLASM_EMPTY_LINE'));
    }
    assert.equal(run(directory, '--check').status, 0);
  });
});

test('build emits matching metadata, preserves public URLs, and check never rewrites files', async () => {
  await withFixture(directory => {
    assert.equal(run(directory).status, 0);
    const { version } = JSON.parse(contents(directory, 'package.json'));
    const loader = contents(directory, 'Ectoplasm.theme.css');
    const css = contents(directory, 'dist/Ectoplasm.css');
    for (const file of [loader, css]) {
      assert.ok(file.startsWith('/**\n * @name Ectoplasm\n'));
      assert.equal((file.match(/@name /g) || []).length, 1);
      assert.ok(file.includes(` * @version ${version}\n`));
      assert.ok(file.includes(' * @source https://github.com/madebyspook/Ectoplasm-Discord\n'));
    }
    assert.match(loader, /@updateUrl https:\/\/madebyspook\.github\.io\/Ectoplasm-Discord\/Ectoplasm\.theme\.css/);
    assert.match(loader, /@import url\("https:\/\/madebyspook\.github\.io\/Ectoplasm-Discord\/dist\/Ectoplasm\.css"\);/);
    const before = outputs(directory);
    assert.equal(run(directory, '--check').status, 0);
    assert.deepEqual(outputs(directory), before);
    assert.equal(run(directory).status, 0);
    assert.deepEqual(outputs(directory).map(file => file.contents), before.map(file => file.contents));
  });
});

test('check detects either stale artifact and missing files without repairing them', async () => {
  await withFixture(directory => {
    assert.equal(run(directory, '--check').status, 1);
    assert.equal(existsSync(join(directory, 'dist')), false);
    assert.equal(existsSync(join(directory, 'Ectoplasm.theme.css')), false);
    assert.equal(run(directory).status, 0);
    for (const path of ['Ectoplasm.theme.css', 'dist/Ectoplasm.css']) {
      writeFileSync(join(directory, path), 'stale artifact');
      const result = run(directory, '--check');
      assert.equal(result.status, 1);
      assert.ok(result.stderr.includes(normalize(path)), result.stderr);
      assert.equal(contents(directory, path), 'stale artifact');
      assert.equal(run(directory).status, 0);
    }
  });
});

test('Brand tokens, shared configuration, and metadata reach both artifacts without bypassing check', async () => {
  await withFixture(directory => {
    assert.equal(run(directory).status, 0);
    const before = outputs(directory);
    const brand = join(directory, '.generated/brand.css');
    writeFileSync(brand, readFileSync(brand, 'utf8').replace(/--brand-color-neon:\s*[^;]+;/, '--brand-color-neon: #f0ab12;'));
    assert.equal(run(directory, '--check').status, 1);
    assert.deepEqual(outputs(directory), before, 'Checking changed Brand tokens must not rewrite either artifact.');

    const configuration = join(directory, 'src/abstracts/_configuration.scss');
    writeFileSync(configuration, readFileSync(configuration, 'utf8')
      .replace(/\/\/ --spook-accent:[^;]+;/, '--spook-accent: #ff00ff;')
      .replace('--spook-bg-darken-factor: 0;', '--spook-bg-darken-factor: 0.4;'));
    const pkg = JSON.parse(contents(directory, 'package.json'));
    const lock = JSON.parse(contents(directory, 'package-lock.json'));
    pkg.version = lock.version = lock.packages[''].version = '9.8.7';
    writeFileSync(join(directory, 'package.json'), JSON.stringify(pkg));
    writeFileSync(join(directory, 'package-lock.json'), JSON.stringify(lock));
    assert.equal(run(directory).status, 0);
    for (const path of ['Ectoplasm.theme.css', 'dist/Ectoplasm.css']) {
      const file = contents(directory, path);
      assert.equal((file.match(/@name /g) || []).length, 1);
      assert.ok(file.includes('@version 9.8.7'));
      assert.match(file, /^\s*--spook-accent: #ff00ff;/m);
      assert.ok(file.includes('--spook-bg-darken-factor: 0.4;'));
    }
    const css = contents(directory, 'dist/Ectoplasm.css');
    assert.match(css, /--brand-color-neon: #f0ab12;/i);
    assert.match(css, /--spook-neon: var\(--brand-color-neon\);/);
    assert.match(css, /color: var\(--spook-neon\)/);
    assert.ok(css.indexOf('--spook-accent: var(--brand-color-electric);') < css.indexOf('--spook-accent: #ff00ff;'));
    const loader = contents(directory, 'Ectoplasm.theme.css');
    assert.doesNotMatch(loader, /--brand-color-neon:/);
    assert.equal((loader.match(/@import /g) || []).length, 1);
    assert.ok(loader.indexOf('@import') < loader.indexOf(':root'), 'User configuration must follow the imported defaults.');
    assert.equal(run(directory, '--check').status, 0);
  });
});

test('invalid flags and installation destinations fail before producing files', async () => {
  await withFixture(directory => {
    const invalid = [
      ['--betterdiscord'],
      ['--check', '--watch'],
      ['--check', '--dev'],
      ['--dev'],
      ['--themes-dir', directory],
      ['--watch', '--dev', '--themes-dir', ''],
      ['--watch', '--dev', '--themes-dir', join(directory, 'missing')],
      ['--watch', '--dev', '--themes-dir', join(directory, 'package.json')],
      ['unexpected-argument'],
    ];
    for (const args of invalid) {
      const result = run(directory, ...args);
      assert.equal(result.status, 1, args.join(' '));
      assert.match(result.stderr, /Build failed:/);
      assert.equal(existsSync(join(directory, 'dist')), false);
    }
  });
});

test('version mismatch or invalid metadata leaves previous generated outputs intact', async () => {
  await withFixture(directory => {
    assert.equal(run(directory).status, 0);
    const before = outputs(directory);
    const pkg = JSON.parse(contents(directory, 'package.json'));
    for (const change of [{ version: '9.0.0' }, { version: '1.3' }, { description: 'invalid */ header' }]) {
      writeFileSync(join(directory, 'package.json'), JSON.stringify({ ...pkg, ...change }));
      const result = run(directory);
      assert.equal(result.status, 1);
      assert.deepEqual(outputs(directory), before);
    }
  });
});

test('a Sass error in either entry point leaves previous outputs intact', async () => {
  await withFixture(directory => {
    assert.equal(run(directory).status, 0);
    const before = outputs(directory);
    for (const path of ['src/sections/_global.scss', 'src/loader.scss']) {
      const original = contents(directory, path);
      writeFileSync(join(directory, path), 'invalid {');
      const result = run(directory);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /Build failed:/);
      assert.deepEqual(outputs(directory), before);
      writeFileSync(join(directory, path), original);
    }
  });
});

test('watch recovers from errors, detects metadata and file changes, and writes the dev file in place', async () => {
  await withFixture(async directory => {
    const themes = join(directory, 'theme folder');
    mkdirSync(themes);
    const installed = join(themes, 'EctoplasmDev.theme.css');
    writeFileSync(installed, 'previous installed theme');
    const inode = statSync(installed).ino;
    const globalPath = join(directory, 'src/sections/_global.scss');
    const original = readFileSync(globalPath, 'utf8');
    writeFileSync(globalPath, 'invalid {');
    const child = spawn(process.execPath, [join(directory, 'scripts/build.mjs'), '--watch', '--dev', '--themes-dir', themes], {
      cwd: directory,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    child.stdout.on('data', data => { output += data; });
    child.stderr.on('data', data => { output += data; });
    try {
      await waitFor(() => output.includes('Build failed:'), child, () => output);
      assert.equal(readFileSync(installed, 'utf8'), 'previous installed theme');
      writeFileSync(globalPath, `${original}\n.tooling-probe { opacity: 0.314; }\n`);
      await waitFor(() => readFileSync(installed, 'utf8').includes('opacity: 0.314;'), child, () => output);
      assert.equal(statSync(installed).ino, inode, 'Development installation must retain its inode.');
      const dev = readFileSync(installed, 'utf8');
      assert.equal((dev.match(/@name /g) || []).length, 1);
      assert.match(dev, /^\/\*\*\n \* @name EctoplasmDev\n/);
      assert.match(dev, /--brand-color-electric: #[\da-f]+;/i);
      assert.match(dev, /--spook-accent: var\(--brand-color-electric\);/);
      assert.equal(dev.includes('@updateUrl'), false);
      assert.equal(dev.includes('@import'), false);

      const pkg = JSON.parse(contents(directory, 'package.json'));
      const lock = JSON.parse(contents(directory, 'package-lock.json'));
      pkg.version = lock.version = lock.packages[''].version = '1.4.4';
      writeFileSync(join(directory, 'package.json'), JSON.stringify(pkg));
      writeFileSync(join(directory, 'package-lock.json'), JSON.stringify(lock));
      await waitFor(() => readFileSync(installed, 'utf8').includes('@version 1.4.4'), child, () => output);
      assert.equal(statSync(installed).ino, inode);

      const mainPath = join(directory, 'src/main.scss');
      const main = readFileSync(mainPath, 'utf8');
      const extraPath = join(directory, 'src/sections/_tooling-probe.scss');
      writeFileSync(extraPath, '.new-file-probe { opacity: 0.271; }\n');
      writeFileSync(mainPath, `${main}\n@use "sections/tooling-probe";\n`);
      await waitFor(() => readFileSync(installed, 'utf8').includes('opacity: 0.271;'), child, () => output);
      rmSync(extraPath);
      writeFileSync(mainPath, main);
      await waitFor(() => !readFileSync(installed, 'utf8').includes('opacity: 0.271;'), child, () => output);

      rmSync(installed);
      mkdirSync(installed);
      output = '';
      writeFileSync(globalPath, `${original}\n.install-error-probe { opacity: 0.618; }\n`);
      await waitFor(() => output.includes('Build failed:'), child, () => output);
      assert.equal(child.exitCode, null);
      rmSync(installed, { recursive: true });
      writeFileSync(installed, 'restored installed theme');
      const restoredInode = statSync(installed).ino;
      writeFileSync(globalPath, `${original}\n.install-recovery-probe { opacity: 0.619; }\n`);
      await waitFor(() => readFileSync(installed, 'utf8').includes('opacity: 0.619;'), child, () => output);
      assert.equal(statSync(installed).ino, restoredInode);
    } finally {
      await stop(child);
    }
  });
});
