/**
 * MOCK menu data for the demo restaurant.
 *
 * In Phase 1 this is replaced by a Prisma query in
 * `app/m/[restaurantSlug]/[tableNumber]/page.tsx` server component.
 *
 * Keeping this file around even after the Prisma swap can be useful for:
 *   - Storybook / unit tests
 *   - Local dev without a running database
 */

import type { Locale } from '@mesero/shared';

export interface MenuItem {
  id: string;
  cat: string;
  nameEs: string;
  nameEn: string;
  descEs: string;
  descEn: string;
  priceCents: number;
  emoji: string;
  popular?: boolean;
  vegetarian?: boolean;
  glutenFree?: boolean;
  lactoseFree?: boolean;
  spicy?: boolean;
  outOfStock?: boolean;
  modifierKeys: string[];
}

export interface ModifierDef {
  key: string;
  nameEs: string;
  nameEn: string;
  priceCents: number;
}

export interface CategoryDef {
  id: string;
  nameEs: string;
  nameEn: string;
}

const peso = (n: number) => n * 100; // pesos → centavos

export const CATEGORIES: CategoryDef[] = [
  { id: 'all', nameEs: 'Todo', nameEn: 'All' },
  { id: 'desayuno', nameEs: 'Desayuno', nameEn: 'Breakfast' },
  { id: 'principales', nameEs: 'Principales', nameEn: 'Mains' },
  { id: 'frituras', nameEs: 'Frituras', nameEn: 'Fried' },
  { id: 'mariscos', nameEs: 'Mariscos', nameEn: 'Seafood' },
  { id: 'sopas', nameEs: 'Sopas', nameEn: 'Soups' },
  { id: 'postres', nameEs: 'Postres', nameEn: 'Dessert' },
  { id: 'bebidas', nameEs: 'Bebidas', nameEn: 'Drinks' },
];

export const MODIFIERS: Record<string, ModifierDef> = {
  'sin-cebolla':     { key: 'sin-cebolla', nameEs: 'Sin cebolla', nameEn: 'No onion', priceCents: 0 },
  'extra-queso':     { key: 'extra-queso', nameEs: 'Extra queso', nameEn: 'Extra cheese', priceCents: peso(60) },
  'sin-salami':      { key: 'sin-salami', nameEs: 'Sin salami', nameEn: 'No salami', priceCents: 0 },
  'extra-aguacate':  { key: 'extra-aguacate', nameEs: 'Extra aguacate', nameEn: 'Extra avocado', priceCents: peso(75) },
  'sin-cilantro':    { key: 'sin-cilantro', nameEs: 'Sin cilantro', nameEn: 'No cilantro', priceCents: 0 },
  'sin-jamon':       { key: 'sin-jamon', nameEs: 'Sin jamón', nameEn: 'No ham', priceCents: 0 },
  'cambiar-pollo':   { key: 'cambiar-pollo', nameEs: 'Cambiar a pollo', nameEn: 'Switch to chicken', priceCents: 0 },
  'cambiar-cerdo':   { key: 'cambiar-cerdo', nameEs: 'Cambiar a cerdo', nameEn: 'Switch to pork', priceCents: peso(50) },
  'extra-arroz':     { key: 'extra-arroz', nameEs: 'Extra arroz', nameEn: 'Extra rice', priceCents: peso(50) },
  'sin-yuca':        { key: 'sin-yuca', nameEs: 'Sin yuca', nameEn: 'No yuca', priceCents: 0 },
  'extra-yuca':      { key: 'extra-yuca', nameEs: 'Extra yuca', nameEn: 'Extra yuca', priceCents: peso(80) },
  'sin-mayo':        { key: 'sin-mayo', nameEs: 'Sin mayonesa', nameEn: 'No mayo', priceCents: 0 },
  'sin-ajo':         { key: 'sin-ajo', nameEs: 'Sin ajo', nameEn: 'No garlic', priceCents: 0 },
  'extra-mojo':      { key: 'extra-mojo', nameEs: 'Extra mojo', nameEn: 'Extra mojo', priceCents: peso(40) },
  'vegetariano':     { key: 'vegetariano', nameEs: 'Versión vegetariana', nameEn: 'Vegetarian version', priceCents: 0 },
  'con-camarones':   { key: 'con-camarones', nameEs: 'Con camarones', nameEn: 'With shrimp', priceCents: peso(250) },
  'extra-piel':      { key: 'extra-piel', nameEs: 'Más piel crujiente', nameEn: 'More crispy skin', priceCents: 0 },
  'picante':         { key: 'picante', nameEs: 'Picante', nameEn: 'Spicy', priceCents: 0 },
  'mas-picante':     { key: 'mas-picante', nameEs: 'Bien picante', nameEn: 'Extra spicy', priceCents: 0 },
  'con-arroz':       { key: 'con-arroz', nameEs: 'Con arroz', nameEn: 'With rice', priceCents: peso(75) },
  'extra-tostones':  { key: 'extra-tostones', nameEs: 'Extra tostones', nameEn: 'Extra tostones', priceCents: peso(65) },
  'extra-limon':     { key: 'extra-limon', nameEs: 'Extra limón', nameEn: 'Extra lime', priceCents: 0 },
  'sin-galleta':     { key: 'sin-galleta', nameEs: 'Sin galleta', nameEn: 'No cookie', priceCents: 0 },
  'sin-azucar':      { key: 'sin-azucar', nameEs: 'Sin azúcar', nameEn: 'No sugar', priceCents: 0 },
  'extra-hielo':     { key: 'extra-hielo', nameEs: 'Extra hielo', nameEn: 'Extra ice', priceCents: 0 },
  'con-leche':       { key: 'con-leche', nameEs: 'Con leche', nameEn: 'With milk', priceCents: peso(15) },
  'azucar':          { key: 'azucar', nameEs: 'Con azúcar', nameEn: 'With sugar', priceCents: 0 },
};

export const MENU: MenuItem[] = [
  // Desayuno
  { id: 'mangu', cat: 'desayuno', nameEs: 'Mangú con los tres golpes', nameEn: 'Mangú with three sides', descEs: 'Plátano majado, salami criollo, queso frito y huevos. El desayuno dominicano de siempre.', descEn: 'Mashed plantain, Dominican salami, fried cheese and eggs. The classic Dominican breakfast.', priceCents: peso(385), emoji: '🍳', popular: true, modifierKeys: ['sin-cebolla', 'extra-queso', 'sin-salami'] },
  { id: 'huevos-rancheros', cat: 'desayuno', nameEs: 'Huevos rancheros', nameEn: 'Ranchero eggs', descEs: 'Dos huevos sobre arepa con salsa de tomate y aguacate.', descEn: 'Two eggs over arepa with tomato salsa and avocado.', priceCents: peso(320), emoji: '🍳', vegetarian: true, glutenFree: true, modifierKeys: ['extra-aguacate', 'sin-cilantro'] },
  { id: 'mallorca', cat: 'desayuno', nameEs: 'Mallorca con jamón y queso', nameEn: 'Mallorca ham & cheese', descEs: 'Pan dulce caribeño con jamón y queso derretido.', descEn: 'Sweet Caribbean bread with ham and melted cheese.', priceCents: peso(220), emoji: '🥐', modifierKeys: ['sin-jamon', 'extra-queso'] },

  // Principales
  { id: 'la-bandera', cat: 'principales', nameEs: 'La bandera dominicana', nameEn: 'La Bandera Dominicana', descEs: 'Arroz blanco, habichuelas guisadas, carne de res guisada y ensalada verde. El plato nacional.', descEn: 'White rice, stewed beans, stewed beef and green salad. The national dish.', priceCents: peso(525), emoji: '🍛', popular: true, modifierKeys: ['cambiar-pollo', 'cambiar-cerdo', 'sin-cebolla', 'extra-aguacate'] },
  { id: 'pollo-guisado', cat: 'principales', nameEs: 'Pollo guisado', nameEn: 'Stewed chicken', descEs: 'Pollo en salsa criolla con arroz blanco y habichuelas.', descEn: 'Chicken in creole sauce with white rice and beans.', priceCents: peso(475), emoji: '🍗', modifierKeys: ['sin-cebolla', 'sin-cilantro', 'extra-arroz'] },
  { id: 'chivo-guisado', cat: 'principales', nameEs: 'Chivo guisado liniero', nameEn: 'Stewed goat (Liniero style)', descEs: 'Chivo en salsa de orégano y vino, especialidad del Cibao.', descEn: 'Goat in oregano-wine sauce, Cibao specialty.', priceCents: peso(750), emoji: '🍖', popular: true, glutenFree: true, lactoseFree: true, modifierKeys: ['extra-aguacate', 'sin-cebolla'] },
  { id: 'mofongo', cat: 'principales', nameEs: 'Mofongo de chicharrón', nameEn: 'Pork crackling mofongo', descEs: 'Plátano verde majado con chicharrón crujiente y ajo.', descEn: 'Mashed green plantain with crispy pork and garlic.', priceCents: peso(595), emoji: '🥣', popular: true, glutenFree: true, lactoseFree: true, modifierKeys: ['vegetariano', 'con-camarones'] },
  { id: 'sancocho', cat: 'principales', nameEs: 'Sancocho de siete carnes', nameEn: 'Seven-meat sancocho', descEs: 'Sopa contundente con res, pollo, cerdo, longaniza, víveres y maíz.', descEn: 'Hearty stew with beef, chicken, pork, sausage, root vegetables and corn.', priceCents: peso(695), emoji: '🍲', modifierKeys: ['sin-cilantro', 'extra-aguacate'] },
  { id: 'pernil', cat: 'principales', nameEs: 'Pernil al horno', nameEn: 'Roast pork', descEs: 'Pierna de cerdo asada lentamente con piel crujiente.', descEn: 'Slow-roasted pork with crispy skin.', priceCents: peso(625), emoji: '🍖', glutenFree: true, lactoseFree: true, modifierKeys: ['extra-piel', 'sin-cebolla'] },

  // Frituras
  { id: 'chicharron', cat: 'frituras', nameEs: 'Chicharrón de cerdo', nameEn: 'Pork chicharrón', descEs: 'Trozos de cerdo fritos hasta dorar con yuca frita.', descEn: 'Crispy fried pork chunks with fried yuca.', priceCents: peso(425), emoji: '🍤', glutenFree: true, lactoseFree: true, modifierKeys: ['sin-yuca', 'extra-yuca'] },
  { id: 'tostones', cat: 'frituras', nameEs: 'Tostones con ajo', nameEn: 'Tostones with garlic', descEs: 'Plátano verde frito dos veces con mojo de ajo.', descEn: 'Twice-fried green plantain with garlic mojo.', priceCents: peso(195), emoji: '🍌', vegetarian: true, glutenFree: true, lactoseFree: true, modifierKeys: ['sin-ajo', 'extra-mojo'] },
  { id: 'yaroa', cat: 'frituras', nameEs: 'Yaroa de pollo', nameEn: 'Chicken yaroa', descEs: 'Capas de papa o plátano, pollo desmenuzado, queso y mayonesa.', descEn: 'Layers of potato or plantain, shredded chicken, cheese and mayo.', priceCents: peso(350), emoji: '🍟', popular: true, modifierKeys: ['sin-mayo', 'extra-queso'] },
  { id: 'queso-frito', cat: 'frituras', nameEs: 'Queso frito', nameEn: 'Fried cheese', descEs: 'Queso de freír cortado y dorado al sartén.', descEn: 'Frying cheese sliced and pan-seared.', priceCents: peso(240), emoji: '🧀', vegetarian: true, modifierKeys: [] },

  // Mariscos
  { id: 'pescado-coco', cat: 'mariscos', nameEs: 'Pescado con coco samanesa', nameEn: 'Fish in coconut (Samaná)', descEs: 'Filete de pescado en salsa de coco con tostones.', descEn: 'Fish fillet in coconut sauce with tostones.', priceCents: peso(825), emoji: '🐟', popular: true, glutenFree: true, lactoseFree: true, modifierKeys: ['picante', 'extra-tostones'] },
  { id: 'camarones-ajillo', cat: 'mariscos', nameEs: 'Camarones al ajillo', nameEn: 'Garlic shrimp', descEs: 'Camarones salteados en aceite de oliva, ajo y vino blanco.', descEn: 'Shrimp sautéed in olive oil, garlic and white wine.', priceCents: peso(895), emoji: '🍤', glutenFree: true, lactoseFree: true, spicy: true, modifierKeys: ['mas-picante', 'con-arroz'] },
  { id: 'lambi', cat: 'mariscos', nameEs: 'Lambí guisado', nameEn: 'Stewed conch', descEs: 'Caracol del Caribe en salsa criolla con vegetales.', descEn: 'Caribbean conch in creole sauce with vegetables.', priceCents: peso(950), emoji: '🐚', glutenFree: true, outOfStock: true, modifierKeys: ['sin-cilantro'] },

  // Sopas
  { id: 'asopao-pollo', cat: 'sopas', nameEs: 'Asopao de pollo', nameEn: 'Chicken asopao', descEs: 'Sopa de arroz cremosa con pollo, cilantro y limón.', descEn: 'Creamy rice soup with chicken, cilantro and lime.', priceCents: peso(425), emoji: '🍜', lactoseFree: true, modifierKeys: ['sin-cilantro', 'extra-limon'] },
  { id: 'mondongo', cat: 'sopas', nameEs: 'Mondongo', nameEn: 'Tripe stew', descEs: 'Sopa tradicional de mondongo con víveres y maíz.', descEn: 'Traditional tripe soup with root vegetables and corn.', priceCents: peso(495), emoji: '🍲', glutenFree: true, lactoseFree: true, modifierKeys: [] },

  // Postres
  { id: 'tres-leches', cat: 'postres', nameEs: 'Tres leches', nameEn: 'Tres leches cake', descEs: 'Bizcocho empapado en tres tipos de leche con merengue.', descEn: 'Sponge cake soaked in three milks with meringue.', priceCents: peso(250), emoji: '🍰', popular: true, vegetarian: true, modifierKeys: [] },
  { id: 'majarete', cat: 'postres', nameEs: 'Majarete', nameEn: 'Majarete', descEs: 'Crema de maíz dulce con canela.', descEn: 'Sweet corn pudding with cinnamon.', priceCents: peso(195), emoji: '🍮', vegetarian: true, glutenFree: true, modifierKeys: [] },
  { id: 'habichuelas-dulces', cat: 'postres', nameEs: 'Habichuelas con dulce', nameEn: 'Sweet beans dessert', descEs: 'Postre tradicional de habichuelas, leche y batata.', descEn: 'Traditional bean, milk and sweet potato dessert.', priceCents: peso(220), emoji: '🍯', vegetarian: true, glutenFree: true, modifierKeys: ['sin-galleta'] },
  { id: 'flan-coco', cat: 'postres', nameEs: 'Flan de coco', nameEn: 'Coconut flan', descEs: 'Flan caribeño con leche de coco y caramelo.', descEn: 'Caribbean flan with coconut milk and caramel.', priceCents: peso(235), emoji: '🍮', vegetarian: true, glutenFree: true, modifierKeys: [] },

  // Bebidas
  { id: 'morir-sonando', cat: 'bebidas', nameEs: 'Morir soñando', nameEn: 'Morir Soñando', descEs: 'Jugo de naranja con leche evaporada, hielo y vainilla.', descEn: 'Orange juice with evaporated milk, ice and vanilla.', priceCents: peso(175), emoji: '🥤', popular: true, vegetarian: true, glutenFree: true, modifierKeys: ['sin-azucar', 'extra-hielo'] },
  { id: 'mamajuana', cat: 'bebidas', nameEs: 'Mamajuana shot', nameEn: 'Mamajuana shot', descEs: 'Bebida tradicional de ron, vino y miel con hierbas.', descEn: 'Traditional rum, wine and honey drink with herbs.', priceCents: peso(285), emoji: '🥃', vegetarian: true, glutenFree: true, lactoseFree: true, modifierKeys: [] },
  { id: 'jugo-chinola', cat: 'bebidas', nameEs: 'Jugo de chinola', nameEn: 'Passion fruit juice', descEs: 'Jugo natural de maracuyá con un toque de azúcar.', descEn: 'Fresh passion fruit juice with a touch of sugar.', priceCents: peso(145), emoji: '🥭', vegetarian: true, glutenFree: true, lactoseFree: true, modifierKeys: ['sin-azucar'] },
  { id: 'cafe', cat: 'bebidas', nameEs: 'Café dominicano', nameEn: 'Dominican coffee', descEs: 'Café espresso fuerte de la cordillera.', descEn: 'Strong espresso from the cordillera.', priceCents: peso(95), emoji: '☕', vegetarian: true, glutenFree: true, lactoseFree: true, modifierKeys: ['con-leche', 'azucar'] },
  { id: 'presidente', cat: 'bebidas', nameEs: 'Presidente jumbo', nameEn: 'Presidente jumbo beer', descEs: 'La cerveza dominicana, bien fría.', descEn: 'The Dominican beer, ice cold.', priceCents: peso(195), emoji: '🍺', vegetarian: true, glutenFree: true, lactoseFree: true, modifierKeys: [] },
];

export const RESTAURANT = {
  slug: 'sabor-criollo',
  name: 'Sabor Criollo',
  taglineEs: 'Cocina dominicana auténtica · Zona Colonial',
  taglineEn: 'Authentic Dominican cuisine · Colonial Zone',
  loyaltyTarget: 5,
  loyaltyRewardEs: 'postre gratis',
  loyaltyRewardEn: 'free dessert',
  itbisPct: 18,
  servicePct: 10,
  applyServiceCharge: true,
};

export function getMenuItem(id: string): MenuItem | undefined {
  return MENU.find((m) => m.id === id);
}

export function localizedName(item: MenuItem, locale: Locale): string {
  return locale === 'en' ? item.nameEn : item.nameEs;
}

export function localizedDesc(item: MenuItem, locale: Locale): string {
  return locale === 'en' ? item.descEn : item.descEs;
}

export function localizedModifier(mod: ModifierDef, locale: Locale): string {
  return locale === 'en' ? mod.nameEn : mod.nameEs;
}
