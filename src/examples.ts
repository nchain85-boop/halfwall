import type { Request } from './design';

/** Two invented requests, always marked as examples, so the page has something to show on a fresh device. */
export const examples = (zh: boolean): Request[] => [
  { id: 'example-1', at: Date.UTC(2026, 11, 20, 11, 40), code: '1r-crrrrrrrccrrrrj-1850-a-45-56-100', shot: './examples/1.webp', status: 'new', example: true, contact: '',
    name: zh ? '示例：陈小姐' : 'Example: Ms Chen', note: zh ? '我们有一只猫，沙发面料要耐抓。三月收房，希望六月前入住。' : 'We have a cat, so the sofa fabric needs to cope with claws. We get the keys in March and hope to move in by June.' },
  { id: 'example-2', at: Date.UTC(2026, 11, 18, 6, 15), code: '1j-jjjjjjdjjjjjdjj-900-a-45-56-100', shot: './examples/2.webp', status: 'answered', example: true, contact: '',
    name: zh ? '示例：周先生' : 'Example: Mr Zhou', note: zh ? '民宿用，共四间同户型。请按四套报价。' : 'This is for a guesthouse with four identical flats. Please quote for four sets.' },
];
