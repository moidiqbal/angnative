import '@angular/compiler';
import { Location } from '@angular/common';
import assert from 'node:assert/strict';
import { Component, DOCUMENT, Injector, RendererFactory2, createEnvironmentInjector,
  ɵINJECTOR_SCOPE, provideZonelessChangeDetection, PLATFORM_ID, ApplicationRef } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import { AngNativeRendererFactory2 } from '../../packages/core/dist/renderer';
import { FakeDocument } from './overlay-fixture';

class Greeting {}
Component({standalone:true, template:'<span>Welcome</span>'})(Greeting);

async function verify(){
  const factory = new AngNativeRendererFactory2();
  const doc = new FakeDocument(factory.getRenderer(),1024,768);
  const env = createEnvironmentInjector([
    {provide: ɵINJECTOR_SCOPE, useValue:'root'},
    provideZonelessChangeDetection(),
    {provide:Location,useValue:{subscribe(){return {unsubscribe(){}}}}},
    {provide: DOCUMENT, useValue:doc},
    {provide: PLATFORM_ID, useValue:'server'},
    {provide: RendererFactory2, useValue:factory},
    {provide: MATERIAL_ANIMATIONS, useValue:{animationsDisabled:true}},
    {provide: _CdkPrivateStyleLoader, useValue:{load(){}}},
  ],Injector.NULL as any);
  try {
    const service = env.get(MatDialog);
    const ref = service.open(Greeting,{hasBackdrop:false,autoFocus:false,restoreFocus:false,closeOnNavigation:false});
    env.get(ApplicationRef).tick();
    const renderedText = () => {
      const registry = factory.getRenderer().getRegistry();
      const collect = (node: any): string => node.nodeType === 3 ? node.textContent :
        node.children.map((id: number) => collect(registry.get(id))).join('');
      return collect(doc.unwrap(doc.body));
    };
    assert.equal(renderedText(), 'Welcome');
    assert(ref.componentInstance instanceof Greeting);
    assert.equal(service.openDialogs.length,1);
    let result;
    ref.afterClosed().subscribe(value=>result=value);
    ref.close('saved');
    await new Promise(resolve=>setTimeout(resolve,20));
    assert.equal(renderedText(), '');
    assert.equal(result,'saved');
    assert.equal(service.openDialogs.length,0);
    console.log('PASS Material MatDialog.open, component creation and afterClosed');
  } finally { env.destroy(); }
}
verify().catch(error=>{console.error(error);process.exitCode=1;});
