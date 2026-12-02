// Английская версия: юродивые с шутками «только для своих» (Чебурашка) в ней не показываются, в русской — показываются
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {publicContent} from './content.mjs';

test('юродивый с пометкой ruOnly есть по-русски и скрыт по-английски',()=>{
  const raw={profile:{},projects:[],achievements:[],quotes:[],playing:[],friends:{random:false,count:5,items:[
    {name:'Чудик',name_en:'Oddball',ruOnly:true,state:'online',statuses:['Кушает апельсин'],statuses_en:['Eating an orange']},
    {name:'Крол',name_en:'Krol',state:'online',statuses:['Ищет морковь'],statuses_en:['Looking for a carrot']}]}};
  assert.deepEqual(publicContent(raw,new Date(),'ru').friends.map(f=>f.name),['Чудик','Крол']);
  assert.deepEqual(publicContent(raw,new Date(),'en').friends.map(f=>f.name),['Krol']);
});
