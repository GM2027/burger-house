import burgerClassicImg from '../assets/images/burger_classic_1796803970520.jpg';
import burgerCheeseImg from '../assets/images/burger_cheese_1796803969620.jpg';
import burgerDoubleImg from '../assets/images/burger_double_patty_1796803970871.jpg';
import burgerChickenImg from '../assets/images/burger_chicken_1796803972823.jpg';
import burgerBaconImg from '../assets/images/burger_bacon_1796803973033.jpg';
import burgerBulgogiImg from '../assets/images/burger_bulgogi_1796803973163.jpg';
import { ImagePresetKey } from '../types/burger';

export const HERO_BURGER_IMAGE = burgerDoubleImg;

export const PHOTO_ASSETS: Partial<Record<ImagePresetKey, string>> = {
  burger_classic: burgerClassicImg,
  burger_cheese: burgerCheeseImg,
  burger_double: burgerDoubleImg,
  burger_chicken: burgerChickenImg,
  burger_bacon: burgerBaconImg,
  burger_bulgogi: burgerBulgogiImg,
};
