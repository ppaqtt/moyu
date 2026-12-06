import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const gamesDir = join(root, 'src', 'games');
const constantsFile = join(root, 'src', 'utils', 'constants.ts');
const gamePageFile = join(root, 'src', 'pages', 'Game.tsx');

async function main() {
  const entries = await readdir(gamesDir, { withFileTypes: true });
  const gameDirs = entries
    .filter(entry => entry.isDirectory() && !entry.name.startsWith('.'))
    .map(entry => entry.name)
    .sort();

  const constantsSource = await readFile(constantsFile, 'utf-8');
  const listBlock = constantsSource.match(/export const GAMES_LIST[^=]*= \[([\s\S]*?)\n\];/);

  if (!listBlock) {
    console.error('❌ 无法在 src/utils/constants.ts 中找到 GAMES_LIST');
    process.exitCode = 1;
    return;
  }

  const registryIds = [...listBlock[1].matchAll(/\{\s*id: '([^']+)'/g)].map(match => match[1]);
  const registrySet = new Set(registryIds);
  const categorySet = new Set(
    [...listBlock[1].matchAll(/category: '([^']+)'/g)].map(match => match[1])
  );

  const gamePageSource = await readFile(gamePageFile, 'utf-8');
  const imports = [...gamePageSource.matchAll(
    /'([^']+)': \(\) => import\('\.\.\/games\/([^/]+)\/([^']+)'\)/g
  )].map(([, id, dir, file]) => ({ id, dir, file }));

  const importIds = new Set(imports.map(item => item.id));
  const mappedDirs = new Set(imports.map(item => item.dir));

  const unregisteredDirs = gameDirs.filter(dir => !mappedDirs.has(dir));
  const idsWithoutComponent = registryIds.filter(id => !importIds.has(id));
  const componentsWithoutMeta = imports.map(item => item.id).filter(id => !registrySet.has(id));
  const duplicateIds = registryIds.filter((id, index) => registryIds.indexOf(id) !== index);
  const brokenImports = imports.filter(
    item => !existsSync(resolve(root, 'src', 'pages', '..', 'games', item.dir, `${item.file}.tsx`))
      && !existsSync(resolve(root, 'src', 'pages', '..', 'games', item.dir, `${item.file}.ts`))
  );

  const problems = [
    ['目录存在但未映射', unregisteredDirs],
    ['元数据 id 没有对应组件', idsWithoutComponent],
    ['组件 id 没有对应元数据', componentsWithoutMeta],
    ['重复的元数据 id', duplicateIds],
    ['无法解析的 import 路径', brokenImports.map(item => `${item.dir}/${item.file}`)],
  ];

  console.log(`游戏目录：${gameDirs.length}`);
  console.log(`GAMES_LIST：${registryIds.length}`);
  console.log(`Game.tsx 映射：${imports.length}`);
  console.log(`分类数量：${categorySet.size}`);

  let failed = false;
  for (const [label, items] of problems) {
    if (items.length > 0) {
      failed = true;
      console.error(`\n❌ ${label}（${items.length}）：`);
      items.forEach(item => console.error(`   - ${item}`));
    }
  }

  if (failed) {
    process.exitCode = 1;
    return;
  }

  console.log('\n✅ 一致性检查通过：目录、元数据与组件映射完全对应。');
}

main().catch(error => {
  console.error('检查失败：', error);
  process.exitCode = 1;
});
