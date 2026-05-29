/**
 * Seed script — populates a sample restaurant ("Sabor Criollo")
 * with categories, menu items, modifiers, and tables.
 *
 * Run with: pnpm db:seed
 */

import { PrismaClient } from '@prisma/client';
import { randomBytes } from 'node:crypto';

const prisma = new PrismaClient();

const peso = (pesos: number) => Math.round(pesos * 100); // → centavos
const qrToken = () => randomBytes(16).toString('hex');

async function main() {
  console.log('🌱 Seeding sample tenant: Sabor Criollo');

  // ---- Tenant ----
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'sabor-criollo' },
    update: {},
    create: {
      slug: 'sabor-criollo',
      name: 'Sabor Criollo SRL',
      rnc: '101234567',
      status: 'ACTIVE',
      plan: 'FREE',
      activatedAt: new Date(),
      settings: {
        defaultLocale: 'es',
        features: {
          ecf: false,
          loyalty: true,
          splitBill: true,
          whatsappReceipts: true,
          callWaiter: true,
        },
        branding: {
          primaryColor: '#0A0A0A',
          accentColor: '#0F8C4A',
        },
      },
    },
  });

  // ---- Restaurant ----
  const restaurant = await prisma.restaurant.upsert({
    where: { tenantId_slug: { tenantId: tenant.id, slug: 'zona-colonial' } },
    update: {},
    create: {
      tenantId: tenant.id,
      slug: 'zona-colonial',
      name: 'Sabor Criollo',
      tagline: { es: 'Cocina dominicana auténtica · Zona Colonial', en: 'Authentic Dominican cuisine · Colonial Zone' },
      address: 'Calle El Conde 123',
      city: 'Santo Domingo',
      province: 'Distrito Nacional',
      phone: '+18095550100',
      whatsapp: '+18095550100',
      isOpen: true,
      acceptsCash: true,
      acceptsCard: true,
      acceptsTransfer: true,
      itbisPct: 18,
      applyServiceCharge: true,
      servicePct: 10,
      loyaltyEnabled: true,
      loyaltyTarget: 5,
      loyaltyReward: { es: 'Postre gratis', en: 'Free dessert' },
    },
  });

  // ---- Tables ----
  const tableCount = 12;
  for (let i = 1; i <= tableCount; i++) {
    await prisma.restaurantTable.upsert({
      where: { restaurantId_number: { restaurantId: restaurant.id, number: String(i) } },
      update: {},
      create: {
        tenantId: tenant.id,
        restaurantId: restaurant.id,
        number: String(i),
        label: `Mesa ${i}`,
        qrToken: qrToken(),
        capacity: i <= 4 ? 2 : 4,
        isActive: true,
      },
    });
  }

  // ---- Categories ----
  const cats = [
    { slug: 'desayuno', es: 'Desayuno', en: 'Breakfast', position: 1 },
    { slug: 'principales', es: 'Principales', en: 'Mains', position: 2 },
    { slug: 'frituras', es: 'Frituras', en: 'Fried', position: 3 },
    { slug: 'mariscos', es: 'Mariscos', en: 'Seafood', position: 4 },
    { slug: 'sopas', es: 'Sopas', en: 'Soups', position: 5 },
    { slug: 'postres', es: 'Postres', en: 'Dessert', position: 6 },
    { slug: 'bebidas', es: 'Bebidas', en: 'Drinks', position: 7 },
  ];

  const catMap: Record<string, string> = {};
  for (const c of cats) {
    const created = await prisma.menuCategory.upsert({
      where: { restaurantId_slug: { restaurantId: restaurant.id, slug: c.slug } },
      update: {},
      create: {
        tenantId: tenant.id,
        restaurantId: restaurant.id,
        slug: c.slug,
        nameEs: c.es,
        nameEn: c.en,
        position: c.position,
      },
    });
    catMap[c.slug] = created.id;
  }

  // ---- Modifier groups ----
  const modGroupExtras = await prisma.modifierGroup.upsert({
    where: { restaurantId_slug: { restaurantId: restaurant.id, slug: 'extras-comunes' } },
    update: {},
    create: {
      tenantId: tenant.id,
      restaurantId: restaurant.id,
      slug: 'extras-comunes',
      nameEs: 'Extras y modificaciones',
      nameEn: 'Extras and modifications',
      minSelect: 0,
      maxSelect: null,
      modifiers: {
        create: [
          { tenantId: tenant.id, slug: 'sin-cebolla', nameEs: 'Sin cebolla', nameEn: 'No onion', priceCents: 0 },
          { tenantId: tenant.id, slug: 'extra-queso', nameEs: 'Extra queso', nameEn: 'Extra cheese', priceCents: peso(60) },
          { tenantId: tenant.id, slug: 'sin-cilantro', nameEs: 'Sin cilantro', nameEn: 'No cilantro', priceCents: 0 },
          { tenantId: tenant.id, slug: 'extra-aguacate', nameEs: 'Extra aguacate', nameEn: 'Extra avocado', priceCents: peso(75) },
          { tenantId: tenant.id, slug: 'sin-sal', nameEs: 'Sin sal', nameEn: 'No salt', priceCents: 0 },
        ],
      },
    },
  });

  // ---- Menu items (subset; the full 27-item Spanish menu is in apps/customer/lib/data) ----
  const items: Array<{
    slug: string;
    cat: string;
    es: string;
    en: string;
    descEs: string;
    descEn: string;
    price: number;
    emoji: string;
    popular?: boolean;
    veg?: boolean;
    gf?: boolean;
    lf?: boolean;
    spicy?: boolean;
    out?: boolean;
  }> = [
    { slug: 'mangu-tres-golpes', cat: 'desayuno', es: 'Mangú con los tres golpes', en: 'Mangú with three sides', descEs: 'Plátano majado, salami criollo, queso frito y huevos.', descEn: 'Mashed plantain, Dominican salami, fried cheese and eggs.', price: 385, emoji: '🍳', popular: true },
    { slug: 'huevos-rancheros', cat: 'desayuno', es: 'Huevos rancheros', en: 'Ranchero eggs', descEs: 'Dos huevos sobre arepa con salsa de tomate y aguacate.', descEn: 'Two eggs over arepa with tomato salsa and avocado.', price: 320, emoji: '🍳', veg: true, gf: true },
    { slug: 'la-bandera', cat: 'principales', es: 'La bandera dominicana', en: 'La Bandera Dominicana', descEs: 'Arroz blanco, habichuelas guisadas, carne guisada y ensalada.', descEn: 'White rice, stewed beans, stewed beef and salad.', price: 525, emoji: '🍛', popular: true },
    { slug: 'pollo-guisado', cat: 'principales', es: 'Pollo guisado', en: 'Stewed chicken', descEs: 'Pollo en salsa criolla con arroz blanco y habichuelas.', descEn: 'Chicken in creole sauce with rice and beans.', price: 475, emoji: '🍗' },
    { slug: 'chivo-liniero', cat: 'principales', es: 'Chivo guisado liniero', en: 'Stewed goat (Liniero)', descEs: 'Chivo en salsa de orégano y vino.', descEn: 'Goat in oregano-wine sauce.', price: 750, emoji: '🍖', popular: true, gf: true, lf: true },
    { slug: 'mofongo-chicharron', cat: 'principales', es: 'Mofongo de chicharrón', en: 'Pork crackling mofongo', descEs: 'Plátano verde majado con chicharrón crujiente y ajo.', descEn: 'Mashed green plantain with crispy pork and garlic.', price: 595, emoji: '🥣', popular: true, gf: true, lf: true },
    { slug: 'sancocho-siete', cat: 'principales', es: 'Sancocho de siete carnes', en: 'Seven-meat sancocho', descEs: 'Sopa contundente con res, pollo, cerdo, longaniza y víveres.', descEn: 'Hearty stew with beef, chicken, pork, sausage and root vegetables.', price: 695, emoji: '🍲' },
    { slug: 'chicharron-cerdo', cat: 'frituras', es: 'Chicharrón de cerdo', en: 'Pork chicharrón', descEs: 'Trozos de cerdo fritos con yuca frita.', descEn: 'Crispy fried pork chunks with fried yuca.', price: 425, emoji: '🍤', gf: true, lf: true },
    { slug: 'tostones-ajo', cat: 'frituras', es: 'Tostones con ajo', en: 'Tostones with garlic', descEs: 'Plátano verde frito con mojo de ajo.', descEn: 'Twice-fried green plantain with garlic mojo.', price: 195, emoji: '🍌', veg: true, gf: true, lf: true },
    { slug: 'pescado-coco', cat: 'mariscos', es: 'Pescado con coco samanesa', en: 'Fish in coconut (Samaná)', descEs: 'Filete de pescado en salsa de coco con tostones.', descEn: 'Fish fillet in coconut sauce with tostones.', price: 825, emoji: '🐟', popular: true, gf: true, lf: true },
    { slug: 'camarones-ajillo', cat: 'mariscos', es: 'Camarones al ajillo', en: 'Garlic shrimp', descEs: 'Camarones salteados en aceite de oliva, ajo y vino.', descEn: 'Shrimp sautéed in olive oil, garlic and white wine.', price: 895, emoji: '🍤', gf: true, lf: true, spicy: true },
    { slug: 'lambi-guisado', cat: 'mariscos', es: 'Lambí guisado', en: 'Stewed conch', descEs: 'Caracol del Caribe en salsa criolla.', descEn: 'Caribbean conch in creole sauce.', price: 950, emoji: '🐚', gf: true, out: true },
    { slug: 'asopao-pollo', cat: 'sopas', es: 'Asopao de pollo', en: 'Chicken asopao', descEs: 'Sopa de arroz cremosa con pollo, cilantro y limón.', descEn: 'Creamy rice soup with chicken, cilantro and lime.', price: 425, emoji: '🍜', lf: true },
    { slug: 'tres-leches', cat: 'postres', es: 'Tres leches', en: 'Tres leches cake', descEs: 'Bizcocho empapado en tres leches con merengue.', descEn: 'Sponge cake soaked in three milks.', price: 250, emoji: '🍰', popular: true, veg: true },
    { slug: 'morir-sonando', cat: 'bebidas', es: 'Morir soñando', en: 'Morir Soñando', descEs: 'Jugo de naranja con leche evaporada y vainilla.', descEn: 'Orange juice with evaporated milk and vanilla.', price: 175, emoji: '🥤', popular: true, veg: true, gf: true },
    { slug: 'jugo-chinola', cat: 'bebidas', es: 'Jugo de chinola', en: 'Passion fruit juice', descEs: 'Jugo natural de maracuyá.', descEn: 'Fresh passion fruit juice.', price: 145, emoji: '🥭', veg: true, gf: true, lf: true },
    { slug: 'cafe-dominicano', cat: 'bebidas', es: 'Café dominicano', en: 'Dominican coffee', descEs: 'Café espresso fuerte de la cordillera.', descEn: 'Strong espresso from the cordillera.', price: 95, emoji: '☕', veg: true, gf: true, lf: true },
    { slug: 'presidente-jumbo', cat: 'bebidas', es: 'Presidente jumbo', en: 'Presidente jumbo beer', descEs: 'La cerveza dominicana, bien fría.', descEn: 'The Dominican beer, ice cold.', price: 195, emoji: '🍺', veg: true, gf: true, lf: true },
  ];

  for (const it of items) {
    const created = await prisma.menuItem.upsert({
      where: { restaurantId_slug: { restaurantId: restaurant.id, slug: it.slug } },
      update: {
        priceCents: peso(it.price),
        isOutOfStock: !!it.out,
      },
      create: {
        tenantId: tenant.id,
        restaurantId: restaurant.id,
        categoryId: catMap[it.cat]!,
        slug: it.slug,
        nameEs: it.es,
        nameEn: it.en,
        descriptionEs: it.descEs,
        descriptionEn: it.descEn,
        priceCents: peso(it.price),
        emoji: it.emoji,
        isPopular: !!it.popular,
        isVegetarian: !!it.veg,
        isGlutenFree: !!it.gf,
        isLactoseFree: !!it.lf,
        isSpicy: !!it.spicy,
        isOutOfStock: !!it.out,
      },
    });

    // Attach the common-extras modifier group to every food item
    if (it.cat !== 'bebidas' && it.cat !== 'postres') {
      await prisma.menuItemModifierGroup
        .create({
          data: { itemId: created.id, groupId: modGroupExtras.id },
        })
        .catch(() => {
          /* ignore duplicate */
        });
    }
  }

  // ---- NCF range — sample B02 range for consumer receipts ----
  await prisma.ncfRange.upsert({
    where: { tenantId_ncfType_rangeFrom: { tenantId: tenant.id, ncfType: 'B02', rangeFrom: 1 } },
    update: {},
    create: {
      tenantId: tenant.id,
      ncfType: 'B02',
      prefix: 'B02',
      rangeFrom: 1,
      rangeTo: 1000,
      nextSequence: 1,
      isActive: true,
    },
  });

  console.log('✅ Seed complete');
  console.log(`   Tenant:      ${tenant.slug}`);
  console.log(`   Restaurant:  ${restaurant.slug}`);
  console.log(`   Tables:      ${tableCount}`);
  console.log(`   Menu items:  ${items.length}`);
  console.log('');
  console.log('   Try: http://localhost:3000/m/sabor-criollo/7');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
