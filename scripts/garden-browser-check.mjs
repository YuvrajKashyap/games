/* Run against a local server: GARDEN_URL=http://localhost:3017 node scripts/garden-browser-check.mjs
   Requires Playwright (or NODE_PATH pointing to the bundled workspace packages). */
import { createRequire } from 'node:module';
const loadModule = createRequire(import.meta.url);
const { chromium } = loadModule('playwright');
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
const url = process.env.GARDEN_URL || 'http://localhost:3017';
const out = path.resolve('test-results/garden');

(async()=>{
  await fs.mkdir(out,{recursive:true});
  const browser=await chromium.launch({headless:true});
  const context=await browser.newContext({viewport:{width:1440,height:1000},deviceScaleFactor:1});
  const page=await context.newPage();const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.clock.install();
  try {
    await page.goto(`${url}/games/plants-vs-zombies`);
    await page.getByRole('button',{name:'Play adventure'}).waitFor();
    await page.clock.runFor(500);
    await page.locator('.garden-stage').screenshot({path:path.join(out,'menu.png')});
    if(process.env.UPDATE_GARDEN_THUMBNAIL==='1') {
      await fs.mkdir('public/games/plants-vs-zombies',{recursive:true});
      await page.locator('.garden-stage').screenshot({path:'public/games/plants-vs-zombies/thumbnail.png'});
    }
    await page.getByRole('button',{name:'The almanac',exact:true}).click();
    assert.equal(await page.locator('.garden-entries article').count(),8);
    await page.getByRole('button',{name:'The uninvited'}).click();
    assert.equal(await page.locator('.garden-entries article').count(),6);
    await page.getByRole('button',{name:'← Back',exact:true}).click();
    await page.getByRole('button',{name:'Play adventure'}).click();
    assert.equal(await page.locator('.garden-level:disabled').count(),11);
    await page.locator('.garden-stage').screenshot({path:path.join(out,'map.png')});
    await page.locator('.garden-level').first().click();
    await page.getByRole('button',{name:'Plant in row 3, column 1',exact:true}).click();
    await page.clock.runFor(150);
    assert.equal(await page.locator('[aria-label="Sunshine"]').innerText(),'150');
    await page.getByRole('button',{name:'Peashooter, 100 sun',exact:true}).click();
    await page.getByRole('button',{name:'Plant in row 3, column 3',exact:true}).click();
    await page.clock.runFor(150);
    assert.equal(await page.locator('[aria-label="Sunshine"]').innerText(),'50');
    await page.getByRole('button',{name:'How to play',exact:true}).click();
    await page.clock.runFor(150);
    assert.equal(await page.getByRole('dialog',{name:'How to play'}).count(),1);
    const before=await page.locator('.garden-wave-meter').innerText();
    await page.clock.runFor(10000);
    assert.equal(await page.locator('.garden-wave-meter').innerText(),before);
    await page.getByRole('button',{name:'Back to the garden'}).click();
    await page.clock.runFor(150);
    // The shared theater overlay must pause this runtime too.
    await page.locator('.theater-help-button').click();
    await page.clock.runFor(150);
    await page.getByRole('button',{name:'Close how to play',exact:true}).click();
    await page.clock.runFor(150);
    assert.equal(await page.getByRole('dialog',{name:'Paused',exact:true}).count(),1);
    await page.getByRole('button',{name:'Restart this garden',exact:true}).click();
    await page.clock.runFor(150);

    // A real UI playthrough: no state injection, no resource cheats.
    // Plant eight sunflowers, then cover every lane with two shooters.
    const plan=[];
    for(let r=1;r<=5;r++)plan.push({seed:'Sunflower',cost:50,row:r,col:1});
    for(let r=1;r<=5;r++)plan.push({seed:'Peashooter',cost:100,row:r,col:3});
    for(let r=1;r<=3;r++)plan.push({seed:'Sunflower',cost:50,row:r,col:2});
    for(let r=1;r<=5;r++)plan.push({seed:'Peashooter',cost:100,row:r,col:4});
    let placed=0;
    for(let t=0;t<300;t+=2){
      await page.clock.runFor(2000);
      if(await page.getByRole('dialog',{name:'Garden defended',exact:true}).count())break;
      assert.equal(await page.getByRole('dialog',{name:'Garden overrun',exact:true}).count(),0,`UI playthrough lost at ${t}s`);
      await page.keyboard.press('c');
      await page.clock.runFor(100);
      const next=plan[placed];
      if(next){const seed=page.getByRole('button',{name:`${next.seed}, ${next.cost} sun`,exact:true});
        const sun=Number(await page.locator('[aria-label="Sunshine"]').innerText());
        if(sun>=next.cost&&await seed.locator('.garden-recharge').count()===0){
          await seed.click();await page.getByRole('button',{name:`Plant in row ${next.row}, column ${next.col}`,exact:true}).click();placed++;
        }
      }
      if(t===70)await page.locator('.garden-stage').screenshot({path:path.join(out,'battle.png')});
    }
    await page.clock.runFor(200);
    assert.equal(await page.getByRole('dialog',{name:'Garden defended',exact:true}).count(),1,'First garden should complete');
    await page.locator('.garden-stage').screenshot({path:path.join(out,'victory.png')});
    await page.getByRole('button',{name:'Adventure map',exact:true}).click();
    assert.equal(await page.locator('.garden-level:disabled').count(),10);
    await page.reload();
    await page.getByRole('button',{name:'Play adventure'}).click();
    assert.equal(await page.locator('.garden-level:disabled').count(),10,'Unlock must survive reload');

    await page.goto(url);
    const link=page.locator('a[href="/games/plants-vs-zombies"]').first();await link.waitFor();
    await link.scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>Array.from(document.images).some(img=>img.src.includes('plants-vs-zombies')&&img.complete&&img.naturalWidth>0));
    assert.equal(await link.locator('img').evaluate(img=>img.complete&&img.naturalWidth>0),true,'Homepage thumbnail loads');
    await page.screenshot({path:path.join(out,'home.png'),fullPage:false});
    await link.click();await page.getByRole('button',{name:'Play adventure'}).waitFor();
    await page.setViewportSize({width:844,height:390});
    await page.getByRole('button',{name:'Endless survival',exact:true}).click();
    await page.clock.runFor(150);
    await page.getByRole('button',{name:'Plant in row 2, column 1',exact:true}).tap().catch(()=>page.getByRole('button',{name:'Plant in row 2, column 1',exact:true}).click());
    await page.locator('.garden-stage').screenshot({path:path.join(out,'landscape.png')});
    assert.equal(await page.locator('.garden-seed:disabled').count(),0,'Endless unlocks all plants');
    assert.deepEqual(errors,[]);
    console.log('PASS: home card, menu, almanac, campaign locks, planting, help/pause, full UI victory, saved unlock, landscape, endless, no runtime errors.');
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
