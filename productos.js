// CATÁLOGO: aquí se cambian productos, precios y fotos de toda la página.
// opciones: tamaños con su precio.  sabores: se eligen sin cambiar el precio.
const CATEGORIAS = [
  { id: 'tablas', nombre: 'Tablas y cajas', frase: 'El centro de la mesa, y de la plática.' },
  { id: 'fresas', nombre: 'Fresas con crema', frase: 'Una cucharada y se te olvida el lunes.' },
  { id: 'focaccias', nombre: 'Focaccias', frase: 'Pan horneado a diario en nuestro taller. Con papas, aderezo de chipotle y salsa macha.' },
  { id: 'tartas', nombre: 'Tartas y pan', frase: 'Cremosas por dentro, doradas por fuera.' },
  { id: 'brunch', nombre: 'Brunch', frase: 'Para las mañanas que merecen más que un café.' },
  { id: 'dips', nombre: 'Dips y hojaldre', frase: 'Para abrir boca. Suerte guardando para después.' }
];
// Fresas: toppings incluidos y extras con costo
const TOPPINGS = ['Oreo triturada', 'Leche Nido', 'Chispas de chocolate', 'Galletas Lotus', 'Queso de bola', 'Nuez', 'Arándanos', 'Coco rallado'];
const EXTRAS = ['Tarta vasca', 'Kataifi', 'Galleta de chispas de chocolate', 'Fresa cubierta de chocolate'];
const PRECIO_EXTRA = 25;
const PRODUCTOS = [
  { id: 'cerillo', cat: 'tablas', nombre: 'Caja Cerillo', para: '1 persona', foto: 'cerillo', texto: 'Gouda, cheddar, parmesano, salami, aceituna gordal, ate, uva y chocolate. Desde 5 piezas, $220 cada una.', opciones: [['', 250]] },
  { id: 'petit', cat: 'tablas', nombre: 'Caja Petit', para: '2 a 3 personas', foto: 'regalo', texto: 'Gouda, cheddar, brie, parmesano, salami, jamón serrano, pepperoni, ate y frutos rojos.', opciones: [['', 450]] },
  { id: 'mediana', cat: 'tablas', nombre: 'Caja Mediana', para: '4 a 5 personas', foto: 'mediana', texto: 'Seis quesos, tres carnes frías, hummus, ate, nuez, mermelada, chocolate y fruta.', opciones: [['', 650]] },
  { id: 'siena', cat: 'tablas', nombre: 'Tabla Siena', para: '3 a 4 personas', foto: 'valentin', texto: 'Quesos, tres carnes frías, hummus, mermelada, chocolate y fruta, en tabla de madera.', opciones: [['', 750]] },
  { id: 'oliva', cat: 'tablas', nombre: 'Tabla Oliva', para: '5 a 6 personas', foto: 't-oliva', texto: 'La selección completa, con dos chocolates, galletas, palitos de hojaldre y pretzels.', opciones: [['', 950]] },
  { id: 'serrano', cat: 'tablas', nombre: 'Tabla Serrano', para: '6 a 8 personas', foto: 't-serrano', texto: 'Seis quesos, salami, serrano y pepperoni, hummus, aceituna gordal, nuez y fruta.', opciones: [['', 1550]] },
  { id: 'romero', cat: 'tablas', nombre: 'Tabla Romero', para: '12 a 15 personas', foto: 't-romero', texto: 'La más grande. Suma blue cheese y alcanza para toda la familia.', opciones: [['', 2550]] },

  // arma: aparece en "Arma tu vaso". toppings: cuántos incluye cada tamaño. extras: permite sumar los de EXTRAS.
  { id: 'fresas-crema', cat: 'fresas', arma: true, nombre: 'Fresas con crema', recorte: 'c-oreo', texto: 'Fresas y crema de la casa.', opciones: [['12 oz', 125], ['16 oz', 145]], elige: 'Spread', sabores: ['Mermelada de frutos rojos', 'Lechera', 'Dulce de leche', 'Chocolate derretido', 'Chocolate con leche derretido', 'Chocolate blanco derretido', 'Crema de Lotus', 'Crema de pistache'], toppings: [1, 2], extras: true },
  { id: 'london', cat: 'fresas', arma: true, nombre: 'Fresas London', dibujo: 'fresa', texto: 'Fresas bañadas en chocolate.', opciones: [['12 oz', 135], ['16 oz', 150]], elige: 'Chocolate', sabores: ['Con leche', 'Blanco', 'Los dos'], toppings: [1, 2], extras: true },
  { id: 'dubai', cat: 'fresas', nombre: 'Dubai', foto: 'fresas-dubai', texto: 'Fresas, chocolate negro y blanco derretido, crema de pistache, kataifi y pistache.', opciones: [['12 oz', 155], ['16 oz', 175]], extras: true },
  { id: 'dubai-cream', cat: 'fresas', nombre: 'Dubai Cream', recorte: 'c-dubai', texto: 'Fresas, crema de la casa, chocolate derretido, crema de pistache, kataifi y pistache.', opciones: [['12 oz', 155], ['16 oz', 175]], extras: true },
  { id: 'lotus-cream', cat: 'fresas', nombre: 'Lotus Cream', recorte: 'c-lotus', texto: 'Fresas, crema de la casa, spread de Lotus y galleta Lotus.', opciones: [['12 oz', 155], ['16 oz', 175]], extras: true },

  { id: 'mamma', cat: 'focaccias', nombre: 'Morning Mamma', recorte: 'f-mamma', texto: 'Omelette de huevo, mermelada de tocino, untable de quesos, mozzarella y arúgula.', opciones: [['', 200]] },
  { id: 'casa', cat: 'focaccias', nombre: 'La de la casa', recorte: 'f-casa', texto: 'Serrano, mortadela, capicola dulce, pesto, straciatella, mozzarella y arúgula.', opciones: [['', 220]] },
  { id: 'pesto', cat: 'focaccias', nombre: 'Pesto Pop', recorte: 'f-pesto', texto: 'Pechuga de pavo, pesto, untable de quesos, mozzarella y arúgula.', opciones: [['', 240]] },
  { id: 'arrachera', cat: 'focaccias', nombre: 'Arrachera', recorte: 'f-arrachera', texto: 'Arrachera, chimichurri, papas fritas, untable de quesos, mozzarella y arúgula.', opciones: [['', 240]] },
  { id: 'trufada', cat: 'focaccias', nombre: 'La Trufada', recorte: 'f-trufada', texto: 'Serrano, aceite de trufa negra, straciatella, untable de quesos, mozzarella y arúgula.', opciones: [['', 260]] },

  { id: 'tarta', cat: 'tartas', nombre: 'Tarta vasca', foto: 'tarta', texto: 'La mediana es para 8 personas y la grande para 10 a 12.', opciones: [['Chica', 299], ['Mediana', 649], ['Grande', 849]], sabores: ['Clásica', 'Pistache', 'Lotus'] },
  { id: 'rebanada', cat: 'tartas', nombre: 'Rebanada de tarta vasca', dibujo: 'tarta', texto: 'Para cuando no quieres compartir.', opciones: [['', 99]] },
  { id: 'muffin', cat: 'tartas', nombre: 'Muffin', foto: 'muffin', texto: 'El mejor amigo de tu café.', opciones: [['', 65]], sabores: ['Frutos rojos', 'Chispas de chocolate'] },
  { id: 'panque', cat: 'tartas', nombre: 'Panqué de plátano', dibujo: 'rebanada', texto: 'En rebanada.', opciones: [['', 85]] },

  { id: 'bonjour', cat: 'brunch', nombre: 'Bonjour Brunch', foto: 'french', texto: 'Tu plato con guarnición, bebida y muffin.', opciones: [['', 349]], sabores: ['Focaccia', 'Monte Cristo', 'Bagel de salmón', 'French toast'] },
  { id: 'cumple', cat: 'brunch', nombre: 'Paquete Cumpleañero', recorte: 'c-cumple', texto: 'Focaccia, rebanada de tarta vasca e iced latte.', opciones: [['', 399]], sabores: ['Morning Mamma', 'La de la casa', 'Pesto Pop', 'Arrachera', 'La Trufada'] },

  { id: 'dip', cat: 'dips', nombre: 'Dip de la casa', foto: 'dips', texto: 'Cremoso y con galletas.', opciones: [['250 g', 165], ['500 g', 295]], sabores: ['Tocino', 'Cebolla francesa', 'Espinaca y parmesano', '4 quesos', 'Alcachofas'] },
  { id: 'brie', cat: 'dips', nombre: 'Brie hojaldrado', para: '4 personas', foto: 'brie', texto: 'Dorado por fuera, derretido por dentro.', opciones: [['Uno', 450], ['Dúo', 750]], sabores: ['Mermelada de tocino', 'Serrano, nuez y arándano', 'Uno de cada uno'] },
  { id: 'datiles', cat: 'dips', nombre: 'Dátiles rellenos', foto: 'datil', texto: 'Caja de 12 piezas.', opciones: [['', 350]] },
  { id: 'datiles-tocino', cat: 'dips', nombre: 'Dátiles con tocino', foto: 'datil-tocino', texto: 'Rellenos y envueltos en tocino. Caja de 12 piezas.', opciones: [['', 450]] }
];

// CATÁLOGOS DE TEMPORADA (PDF). Cada uno aparece y se quita solo según sus fechas; si no hay ninguno vigente, no se muestra nada.
// Guarda el PDF en assets/catalogos (de preferencia menos de 5 MB) y copia el ejemplo quitándole las dos diagonales.
// portada es opcional: una imagen vertical de la primera página.
const CATALOGOS = [
  // { nombre: 'San Valentín', archivo: 'assets/catalogos/san-valentin.pdf', portada: 'assets/catalogos/san-valentin.webp', desde: '2027-01-20', hasta: '2027-02-14' },
];
