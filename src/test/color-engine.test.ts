import { describe, expect, it } from 'vitest';
import { mixColors } from '../components/ColorMixer';

const c=(id:string,hex:string,amount:number)=>({id,hex,amount});
describe('color engine',()=>{
  it.each(['screen','design','paint'] as const)('preserves identical colors in %s mode',(mode)=>expect(mixColors([c('a','#336699',1),c('b','#336699',5)],mode)).toBe('#336699'));
  it('ignores zero and negative weights',()=>expect(mixColors([c('a','#FF0000',1),c('b','#0000FF',0),c('c','#00FF00',-3)],'screen')).toBe('#FF0000'));
  it.each(['screen','design','paint'] as const)('is order independent in %s mode',(mode)=>{const a=[c('a','#F04438',2),c('b','#2F68E8',1),c('c','#F2C94C',.5)];expect(mixColors(a,mode)).toBe(mixColors([...a].reverse(),mode));});
});
