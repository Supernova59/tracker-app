// Plats « déjà prêts » : une portion adulte normale et des valeurs moyennes pour 100 g.
// Ce sont des estimations : la vraie recette (huile, crème, sauce) peut faire varier de 20 à 30 %.
const dish = (category) => ([id, name, hint, portion, calories, protein, carbs, fat, unit = 'g']) => ({
  id, name, hint, portion, calories, protein, carbs, fat, unit, category,
})

const MEALS = [
  ['lasagnes', 'Lasagnes bolognaise', '1 assiette', 350, 140, 7, 13, 6.5],
  ['hachis', 'Hachis parmentier', '1 assiette', 350, 140, 7, 11, 7.5],
  ['bolo', 'Pâtes bolognaise', '1 assiette', 380, 140, 7, 18, 4.3],
  ['carbo', 'Pâtes carbonara', '1 assiette', 350, 195, 8, 21, 8.5],
  ['pates-saumon', 'Pâtes au saumon', '1 assiette', 350, 165, 8, 18, 6.5],
  ['gratin-pates', 'Gratin de pâtes', '1 assiette', 300, 155, 6.5, 16, 7],
  ['risotto', 'Risotto', '1 assiette', 320, 140, 4, 20, 4.8],
  ['couscous', 'Couscous (viande et légumes)', '1 assiette', 450, 130, 8, 13, 5],
  ['paella', 'Paella', '1 assiette', 380, 140, 8, 17, 4.5],
  ['chili', 'Chili con carne et riz', '1 assiette', 400, 125, 7.5, 15, 3.8],
  ['curry-riz', 'Curry de poulet et riz', '1 assiette', 400, 145, 9, 16, 5],
  ['blanquette', 'Blanquette de veau et riz', '1 assiette', 400, 125, 8.5, 12, 4.8],
  ['bourguignon', 'Bœuf bourguignon (sans accompagnement)', '1 part', 250, 120, 13, 4, 5.5],
  ['carbonade', 'Carbonade flamande (sans accompagnement)', '1 part', 250, 135, 14, 7, 5.5],
  ['pot-au-feu', 'Pot-au-feu', '1 assiette', 400, 85, 8, 5, 3.6],
  ['cassoulet', 'Cassoulet', '1 assiette', 350, 150, 9, 13, 6.5],
  ['choucroute', 'Choucroute garnie', '1 assiette', 450, 120, 6.5, 6, 7.5],
  ['petit-sale', 'Petit salé aux lentilles', '1 assiette', 350, 145, 11, 12, 5.5],
  ['tartiflette', 'Tartiflette', '1 assiette', 350, 170, 7, 12, 10.5],
  ['raclette', 'Raclette complète', '1 repas', 550, 185, 10, 10, 11.5],
  ['quiche', 'Quiche lorraine', '1 part', 170, 265, 9, 18, 17.5],
  ['tarte-legumes', 'Tarte aux légumes', '1 part', 170, 210, 5, 18, 13],
  ['tarte-maroilles', 'Tarte au maroilles', '1 part', 150, 290, 11, 24, 16.5],
  ['welsh', 'Welsh', '1 plat', 350, 235, 12, 10, 15],
  ['moules-frites', 'Moules-frites', '1 portion', 500, 160, 8, 15, 7.3],
  ['croque', 'Croque-monsieur', '1 pièce', 150, 260, 14, 21, 13],
  ['omelette', 'Omelette nature', '3 œufs', 160, 165, 11, 0.8, 13],
  ['tomates-farcies', 'Tomates farcies', '2 pièces', 300, 115, 6.5, 5, 7.5],
  ['endives-jambon', 'Endives au jambon', '2 pièces', 350, 95, 6, 5, 5.5],
  ['ratatouille-riz', 'Ratatouille et riz', '1 assiette', 380, 95, 2, 15, 2.8],
  ['salade-composee', 'Salade composée', '1 assiette', 300, 130, 6, 7, 8.5],
].map(dish('Plats complets'))

const PROTEINS = [
  ['poulet-roti', 'Poulet rôti', '1 cuisse ou 1 paume', 140, 210, 26, 0, 11.5],
  ['escalope', 'Escalope de poulet ou dinde', '1 paume', 130, 145, 28, 0, 3.5],
  ['escalope-panee', 'Escalope panée ou cordon bleu', '1 pièce', 120, 240, 16, 16, 12.5],
  ['steak', 'Steak ou steak haché', '1 paume', 110, 215, 25, 0, 12.5],
  ['roti-porc', 'Rôti ou côte de porc', '1 paume', 130, 215, 27, 0, 12],
  ['saucisse', 'Saucisse ou merguez', '1 pièce', 100, 290, 15, 2, 25],
  ['jambon', 'Jambon blanc', '2 tranches', 80, 115, 20, 1, 3.5],
  ['poisson-blanc', 'Poisson blanc', '1 filet', 140, 105, 21, 0, 2.3],
  ['poisson-pane', 'Poisson pané', '2 pièces', 130, 210, 12, 19, 9.5],
  ['saumon', 'Saumon', '1 pavé', 130, 210, 21, 0, 14],
  ['oeufs', 'Œufs au plat ou durs', '2 œufs', 110, 165, 13, 0.8, 12],
].map(dish('Viandes et poissons'))

const SIDES = [
  ['pates', 'Pâtes', '1 poing et demi', 220, 150, 5, 29, 1.3],
  ['riz', 'Riz', '1 poing', 180, 135, 2.8, 29, 0.6],
  ['semoule', 'Semoule', '1 poing', 180, 140, 4.5, 27, 1.2],
  ['frites', 'Frites', '1 assiette', 180, 280, 3.8, 36, 13],
  ['puree', 'Purée', '3 cuillères à soupe', 220, 100, 2, 14, 4],
  ['pdt-vapeur', 'Pommes de terre à l’eau', '3 moyennes', 220, 80, 1.8, 17, 0.1],
  ['pdt-sautees', 'Pommes de terre sautées', '1 assiette', 200, 150, 2.4, 20, 6.5],
  ['gratin-dauphinois', 'Gratin dauphinois', '1 part', 220, 130, 3.3, 12.5, 7.3],
  ['lentilles', 'Lentilles ou haricots secs', '1 poing', 200, 120, 8.5, 17, 1],
  ['legumes', 'Légumes cuits', '1 à 2 poings', 200, 45, 1.8, 5, 1.5],
  ['legumes-creme', 'Légumes à la crème ou au beurre', '1 à 2 poings', 200, 85, 2, 5.5, 6],
  ['petits-pois', 'Petits pois carottes', '1 poing', 180, 70, 3.8, 10, 1],
  ['pain', 'Pain', '2 tranches', 60, 270, 8.8, 55, 1.4],
  ['sauce', 'Sauce (crème, poivre, mayo...)', '2 cuillères à soupe', 40, 300, 1.5, 6, 30],
].map(dish('Accompagnements'))

const STARTERS = [
  ['soupe', 'Soupe de légumes', '1 bol', 300, 38, 1, 5, 1.5, 'ml'],
  ['salade-verte', 'Salade verte avec vinaigrette', '1 bol', 70, 95, 1.2, 2, 9],
  ['crudites', 'Crudités avec vinaigrette', '1 petite assiette', 120, 85, 1, 6, 6],
  ['charcuterie', 'Charcuterie', '3 à 4 tranches', 50, 350, 21, 1.5, 29],
  ['fromage', 'Fromage', '1 à 2 morceaux', 40, 350, 22, 0.8, 29],
  ['chips', 'Chips', '1 petit bol', 40, 535, 6, 51, 33],
].map(dish('Entrées et fromages'))

const FAST_FOOD = [
  ['burger', 'Burger', '1 pièce', 220, 250, 13, 22, 12],
  ['pizza', 'Pizza', '1 entière', 420, 250, 11, 31, 9],
  ['kebab', 'Kebab', '1 sandwich', 380, 215, 11, 20, 10],
  ['tacos', 'Tacos français', '1 taille M', 400, 225, 11, 21, 10.5],
  ['sandwich', 'Sandwich jambon-beurre', '1 demi-baguette', 210, 270, 12, 33, 9.5],
  ['americain', 'Américain-frites', '1 sandwich', 450, 260, 8.5, 28, 12.5],
  ['nuggets', 'Nuggets', '6 pièces', 110, 260, 15, 17, 14.5],
  ['sushi', 'Sushis et makis', '12 pièces', 330, 150, 6, 26, 2.5],
  ['panini', 'Panini', '1 pièce', 220, 250, 12, 29, 9.5],
].map(dish('Sur le pouce'))

const BREAKFAST = [
  ['tartines', 'Tartines beurre-confiture', '2 tranches', 90, 310, 6, 48, 10],
  ['cereales-lait', 'Céréales avec lait', '1 bol', 250, 125, 4, 21, 2.7],
  ['croissant', 'Croissant ou pain au chocolat', '1 pièce', 65, 410, 7.5, 46, 21.5],
  ['crepe', 'Crêpe au sucre ou à la pâte à tartiner', '1 pièce', 75, 270, 6, 40, 9.5],
  ['yaourt', 'Yaourt nature ou aux fruits', '1 pot', 125, 80, 3.8, 11, 2.2],
  ['compote', 'Compote', '1 pot', 100, 70, 0.3, 16, 0.2],
  ['fruit', 'Fruit', '1 pièce', 150, 55, 0.6, 12.5, 0.2],
  ['gateau', 'Gâteau ou part de tarte', '1 part', 100, 340, 4.8, 44, 16],
  ['biscuits', 'Biscuits', '4 pièces', 40, 480, 6.5, 66, 21],
  ['creme-dessert', 'Crème dessert ou mousse', '1 pot', 110, 140, 3.6, 20, 5],
  ['glace', 'Glace', '2 boules', 110, 200, 3.4, 25, 9.5],
  ['chocolat', 'Chocolat', '4 carrés', 25, 545, 7, 55, 33],
].map(dish('Petit-déj et desserts'))

const DRINKS = [
  ['soda', 'Soda', '1 canette', 330, 42, 0, 10.5, 0, 'ml'],
  ['jus', 'Jus de fruits', '1 verre', 200, 45, 0.5, 10, 0.1, 'ml'],
  ['lait', 'Lait ou chocolat chaud', '1 bol', 250, 65, 3.3, 7.5, 2, 'ml'],
  ['biere', 'Bière', '1 demi', 250, 43, 0.4, 3.3, 0, 'ml'],
  ['vin', 'Vin', '1 verre', 125, 83, 0.1, 1.5, 0, 'ml'],
].map(dish('Boissons'))

export const dishesDB = [
  ...MEALS, ...PROTEINS, ...SIDES, ...STARTERS, ...FAST_FOOD, ...BREAKFAST, ...DRINKS,
]

export const DISH_CATEGORIES = [...new Set(dishesDB.map((d) => d.category))]
