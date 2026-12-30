// Plats « déjà prêts » : une portion adulte normale et des valeurs moyennes pour 100 g.
// Source : table Ciqual 2025 (Anses), en direct ou en combinant plusieurs aliments.
// Hors Ciqual, valeurs estimées : pâtes au saumon, risotto, carbonade flamande (sans accompagnement), welsh, sauce (crème, poivre, mayo...), tacos français, américain-frites, crêpe au sucre ou à la pâte à tartiner, chocolat chaud, pâte à tartiner et bonbons (étiquettes).
// La vraie recette (huile, crème, sauce) peut faire varier de 20 à 30 %.
const dish = (category) => ([id, name, hint, portion, calories, protein, carbs, fat, unit = 'g']) => ({
  id, name, hint, portion, calories, protein, carbs, fat, unit, category,
})

const MEALS = [
  ['lasagnes', 'Lasagnes bolognaise', '1 assiette', 350, 134, 6.3, 13.5, 5.7],
  ['hachis', 'Hachis parmentier', '1 assiette', 350, 138, 6, 9.4, 8.2],
  ['bolo', 'Pâtes bolognaise', '1 assiette', 380, 116, 5.3, 13.6, 4.1],
  ['carbo', 'Pâtes carbonara', '1 assiette', 350, 161, 5.9, 14.2, 8.7],
  ['pates-saumon', 'Pâtes au saumon', '1 assiette', 350, 165, 8, 18, 6.5],
  ['gratin-pates', 'Gratin de pâtes', '1 assiette', 300, 179, 7.1, 16.4, 9.2],
  ['risotto', 'Risotto', '1 assiette', 320, 140, 4, 20, 4.8],
  ['couscous', 'Couscous (viande et légumes)', '1 assiette', 450, 128, 7.6, 12.5, 4.7],
  ['paella', 'Paella', '1 assiette', 380, 135, 6.4, 22, 2.2],
  ['chili', 'Chili con carne et riz', '1 assiette', 400, 131, 5.7, 20.1, 2.4],
  ['curry-riz', 'Curry de poulet et riz', '1 assiette', 400, 137, 7.6, 15.7, 4.4],
  ['blanquette', 'Blanquette de veau et riz', '1 assiette', 400, 129, 10.8, 14.4, 2.8],
  ['bourguignon', 'Bœuf bourguignon (sans accompagnement)', '1 part', 250, 109, 11.7, 4.2, 4.7],
  ['carbonade', 'Carbonade flamande (sans accompagnement)', '1 part', 250, 135, 14, 7, 5.5],
  ['pot-au-feu', 'Pot-au-feu', '1 assiette', 400, 78, 10.9, 3.2, 2],
  ['cassoulet', 'Cassoulet', '1 assiette', 350, 129, 8.1, 9.4, 5.8],
  ['choucroute', 'Choucroute garnie', '1 assiette', 450, 109, 5.1, 2.8, 8.1],
  ['petit-sale', 'Petit salé aux lentilles', '1 assiette', 350, 118, 8.2, 8.9, 4.9],
  ['tartiflette', 'Tartiflette', '1 assiette', 350, 161, 6, 13.5, 8.9],
  ['raclette', 'Raclette complète', '1 repas', 550, 205, 12.7, 8, 13.3],
  ['quiche', 'Quiche lorraine', '1 part', 170, 269, 8.4, 21.5, 16.4],
  ['tarte-legumes', 'Tarte aux légumes', '1 part', 170, 216, 5, 21.8, 11.7],
  ['tarte-maroilles', 'Tarte au maroilles', '1 part', 150, 318, 14, 23, 18.3],
  ['welsh', 'Welsh', '1 plat', 350, 235, 12, 10, 15],
  ['moules-frites', 'Moules-frites', '1 portion', 500, 158, 7.5, 17.5, 6.1],
  ['croque', 'Croque-monsieur', '1 pièce', 150, 253, 10.6, 26.1, 11.4],
  ['omelette', 'Omelette nature', '3 œufs', 160, 196, 13.8, 0.9, 15.3],
  ['tomates-farcies', 'Tomates farcies', '2 pièces', 300, 127, 6, 3, 9.7],
  ['endives-jambon', 'Endives au jambon', '2 pièces', 350, 109, 7.4, 4.7, 6.3],
  ['ratatouille-riz', 'Ratatouille et riz', '1 assiette', 380, 96, 2, 16.1, 2.2],
  ['salade-composee', 'Salade composée', '1 assiette', 300, 110, 8.1, 6.4, 5.3],
].map(dish('Plats complets'))

const PROTEINS = [
  ['poulet-roti', 'Poulet rôti', '1 cuisse ou 1 paume', 140, 205, 25.9, 0, 11.3],
  ['escalope', 'Escalope de poulet ou dinde', '1 paume', 130, 141, 30.1, 0, 2],
  ['escalope-panee', 'Escalope panée ou cordon bleu', '1 pièce', 120, 226, 14, 14.6, 12.2],
  ['steak', 'Steak ou steak haché', '1 paume', 110, 229, 23.8, 0, 14.9],
  ['roti-porc', 'Rôti ou côte de porc', '1 paume', 130, 207, 29.4, 0.2, 9.9],
  ['saucisse', 'Saucisse ou merguez', '1 pièce', 100, 286, 17.4, 1.2, 23.4],
  ['jambon', 'Jambon blanc', '2 tranches', 80, 117, 20.5, 0.8, 3.5],
  ['poisson-blanc', 'Poisson blanc', '1 filet', 140, 114, 22, 0.3, 2.7],
  ['poisson-pane', 'Poisson pané', '2 pièces', 130, 194, 11.9, 13.5, 10],
  ['saumon', 'Saumon', '1 pavé', 130, 205, 23.2, 0.6, 12.2],
  ['oeufs', 'Œufs au plat ou durs', '2 œufs', 110, 134, 13.5, 0.5, 8.6],
].map(dish('Viandes et poissons'))

const SIDES = [
  ['pates', 'Pâtes', '1 poing et demi', 220, 167, 6.1, 31.4, 1.1],
  ['riz', 'Riz', '1 poing', 180, 155, 3.1, 33.2, 0.7],
  ['semoule', 'Semoule', '1 poing', 180, 164, 5.8, 31, 0.9],
  ['frites', 'Frites', '1 assiette', 180, 258, 3.3, 32.7, 11.9],
  ['puree', 'Purée', '3 cuillères à soupe', 220, 97, 2.1, 13, 3.7],
  ['pdt-vapeur', 'Pommes de terre à l’eau', '3 moyennes', 220, 81, 1.8, 16.8, 0.3],
  ['pdt-sautees', 'Pommes de terre sautées', '1 assiette', 200, 156, 2.8, 23, 4.8],
  ['gratin-dauphinois', 'Gratin dauphinois', '1 part', 220, 113, 3.4, 14.5, 4.2],
  ['lentilles', 'Lentilles ou haricots secs', '1 poing', 200, 113, 8.2, 13.8, 0.8],
  ['legumes', 'Légumes cuits', '1 à 2 poings', 200, 42, 1.7, 3.6, 1.8],
  ['legumes-creme', 'Légumes à la crème ou au beurre', '1 à 2 poings', 200, 105, 3.6, 6.7, 6.5],
  ['petits-pois', 'Petits pois carottes', '1 poing', 180, 54, 2.5, 8.6, 0.4],
  ['pain', 'Pain', '2 tranches', 60, 276, 8.2, 55, 1.4],
  ['sauce', 'Sauce (crème, poivre, mayo...)', '2 cuillères à soupe', 40, 300, 1.5, 6, 30],
].map(dish('Accompagnements'))

const STARTERS = [
  ['soupe', 'Soupe de légumes', '1 bol', 300, 40, 1.4, 4.8, 1.4, 'ml'],
  ['salade-verte', 'Salade verte avec vinaigrette', '1 bol', 70, 93, 0.9, 1.7, 8.8],
  ['crudites', 'Crudités avec vinaigrette', '1 petite assiette', 120, 84, 0.9, 3, 7.4],
  ['charcuterie', 'Charcuterie', '3 à 4 tranches', 50, 241, 18.6, 1.9, 17.5],
  ['fromage', 'Fromage', '1 à 2 morceaux', 40, 324, 21.1, 0.7, 26.3],
  ['chips', 'Chips', '1 petit bol', 40, 532, 6, 51, 32.7],
].map(dish('Entrées et fromages'))

const FAST_FOOD = [
  ['burger', 'Burger', '1 pièce', 220, 290, 13.7, 22.3, 15.8],
  ['pizza', 'Pizza', '1 entière', 420, 234, 10, 27.4, 8.9],
  ['kebab', 'Kebab', '1 sandwich', 380, 232, 15.2, 17, 10.9],
  ['tacos', 'Tacos français', '1 taille M', 400, 225, 11, 21, 10.5],
  ['sandwich', 'Sandwich jambon-beurre', '1 demi-baguette', 210, 285, 11.6, 35.1, 10.5],
  ['americain', 'Américain-frites', '1 sandwich', 450, 260, 8.5, 28, 12.5],
  ['nuggets', 'Nuggets', '6 pièces', 110, 250, 15.6, 19.4, 11.6],
  ['sushi', 'Sushis et makis', '12 pièces', 330, 171, 6.7, 26.9, 3.7],
  ['panini', 'Panini', '1 pièce', 220, 237, 14.2, 25.7, 8.3],
].map(dish('Sur le pouce'))

const BREAKFAST = [
  ['tartines', 'Tartines beurre-confiture', '2 tranches', 90, 323, 5.6, 50.2, 10.2],
  ['cereales-lait', 'Céréales avec lait', '1 bol', 250, 104, 4.2, 15.9, 2.5],
  ['croissant', 'Croissant ou pain au chocolat', '1 pièce', 65, 412, 6.3, 47.6, 21.1],
  ['crepe', 'Crêpe au sucre ou à la pâte à tartiner', '1 pièce', 75, 270, 6, 40, 9.5],
  ['yaourt', 'Yaourt sucré ou aux fruits', '1 pot', 125, 89, 3.2, 12.6, 2.4],
  ['compote', 'Compote', '1 pot', 100, 94, 0.2, 22.4, 0.2],
  ['fruit', 'Fruit', '1 pièce', 150, 57, 0.7, 12.1, 0.3],
  ['gateau', 'Gâteau', '1 part', 80, 410, 5.5, 51.8, 19.6],
  ['tarte-fruits', 'Tarte aux fruits', '1 part', 130, 227, 2.5, 32.7, 8.8],
  ['biscuits', 'Biscuits', '4 pièces', 40, 433, 7.8, 67.8, 13.8],
  ['creme-dessert', 'Crème dessert ou mousse', '1 pot', 110, 138, 3.5, 17.4, 5.8],
  ['glace', 'Glace', '2 boules', 110, 191, 2.5, 26.1, 8.4],
  ['pate-tartiner', 'Pâte à tartiner', '1 cuillère à soupe', 20, 539, 6.3, 57.5, 30.9],
  ['bonbons', 'Bonbons', '1 poignée', 40, 343, 6.9, 77, 0.2],
  ['chocolat', 'Chocolat', '4 carrés', 25, 552, 7.6, 50.4, 34.2],
].map(dish('Petit-déj et desserts'))

const DRINKS = [
  ['soda', 'Soda', '1 canette', 330, 40, 0, 10, 0, 'ml'],
  ['jus', 'Jus de fruits', '1 verre', 200, 47, 0.5, 10.2, 0.1, 'ml'],
  ['lait', 'Lait', '1 bol', 250, 48, 3.5, 5, 1.6, 'ml'],
  ['chocolat-chaud', 'Chocolat chaud', '1 bol', 250, 72, 3.4, 9.8, 2, 'ml'],
  ['biere', 'Bière', '1 demi', 250, 39, 0.4, 3.1, 0, 'ml'],
  ['vin', 'Vin', '1 verre', 125, 76, 0.2, 0, 0.5, 'ml'],
].map(dish('Boissons'))

export const dishesDB = [
  ...MEALS, ...PROTEINS, ...SIDES, ...STARTERS, ...FAST_FOOD, ...BREAKFAST, ...DRINKS,
]

export const DISH_CATEGORIES = [...new Set(dishesDB.map((d) => d.category))]
