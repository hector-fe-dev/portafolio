// Comal y Sal is an invented restaurant. Every name, dish, price and address here is fictional.
export type Lang = 'en' | 'es';
export const TIME_ZONE = 'America/Mexico_City';

// Opening hours by weekday, 0 = Sunday. Times in minutes after midnight; a close past 24:00 runs into the next day.
export const hours: ([number, number] | null)[] = [
  [13 * 60, 18 * 60], null, [13 * 60, 23 * 60], [13 * 60, 23 * 60], [13 * 60, 23 * 60], [13 * 60, 24 * 60], [13 * 60, 24 * 60],
];

export const address = { street: 'Calle de los Comales 14', area: 'Centro', city: 'Santiago de Querétaro', region: 'Qro.', postal: '76000', country: 'MX' };

type Text = Record<Lang, string>;
export interface Dish { name: string; text: Text; price: number; veg?: boolean; hot?: 1 | 2 }
export interface Section { id: string; name: Text; note?: Text; dishes: Dish[] }

export const menu: Section[] = [
  { id: 'antojitos', name: { en: 'To start', es: 'Antojitos' }, dishes: [
    { name: 'Guacamole de molcajete', text: { en: 'Avocado, serrano and lime, crushed to order. With fresh totopos.', es: 'Aguacate, serrano y limón, martajado al momento. Con totopos recién hechos.' }, price: 145, veg: true, hot: 1 },
    { name: 'Esquites', text: { en: 'Charred corn with epazote, lime, mayonnaise and chile piquín.', es: 'Elote asado con epazote, limón, mayonesa y chile piquín.' }, price: 85, veg: true, hot: 1 },
    { name: 'Tostada de atún', text: { en: 'Seared tuna, chipotle mayonnaise, avocado and crispy leeks.', es: 'Atún sellado, mayonesa de chipotle, aguacate y poro frito.' }, price: 165 },
    { name: 'Sopa de tortilla', text: { en: 'Tomato and pasilla broth, crisp tortilla, queso fresco and cream.', es: 'Caldo de jitomate y pasilla, tortilla dorada, queso fresco y crema.' }, price: 110, veg: true },
  ] },
  { id: 'comal', name: { en: 'Off the comal', es: 'Del comal' }, note: { en: 'Blue or yellow corn tortillas, made all day.', es: 'Tortillas de maíz azul o amarillo, hechas todo el día.' }, dishes: [
    { name: 'Tacos de suadero', text: { en: 'Three tacos, slow-cooked beef, onion, cilantro and salsa verde.', es: 'Tres tacos de suadero confitado, cebolla, cilantro y salsa verde.' }, price: 135, hot: 1 },
    { name: 'Tacos al pastor', text: { en: 'Three tacos, achiote pork, pineapple and salsa de árbol.', es: 'Tres tacos de cerdo al achiote, piña y salsa de árbol.' }, price: 135, hot: 2 },
    { name: 'Quesadilla de flor de calabaza', text: { en: 'Squash blossom, Oaxaca cheese and epazote on blue corn.', es: 'Flor de calabaza, queso Oaxaca y epazote en maíz azul.' }, price: 95, veg: true },
    { name: 'Tlayuda', text: { en: 'Large crisp tortilla, black beans, quesillo, cabbage and chorizo.', es: 'Tortilla grande y dorada, frijol negro, quesillo, col y chorizo.' }, price: 175, hot: 1 },
    { name: 'Tacos de hongos', text: { en: 'Three tacos, wild mushrooms with garlic, guajillo and pickled onion.', es: 'Tres tacos de hongos al ajillo con guajillo y cebolla encurtida.' }, price: 125, veg: true, hot: 1 },
  ] },
  { id: 'fuertes', name: { en: 'Mains', es: 'Platos fuertes' }, dishes: [
    { name: 'Mole negro', text: { en: 'Chicken leg in mole made with 28 ingredients, sesame and rice.', es: 'Pierna de pollo en mole de 28 ingredientes, ajonjolí y arroz.' }, price: 265, hot: 1 },
    { name: 'Pescado a la talla', text: { en: 'Grilled whole fish, half red adobo, half green herbs. For two.', es: 'Pescado entero a la parrilla, mitad adobo rojo, mitad hierbas. Para dos.' }, price: 520, hot: 2 },
    { name: 'Enchiladas de mole verde', text: { en: 'Pumpkin seed and tomatillo mole, roasted vegetables and cream.', es: 'Mole de pepita y tomate verde, verduras asadas y crema.' }, price: 210, veg: true, hot: 1 },
    { name: 'Chile en nogada', text: { en: 'Poblano stuffed with picadillo, walnut sauce and pomegranate. In season.', es: 'Poblano relleno de picadillo, nogada y granada. De temporada.' }, price: 290 },
  ] },
  { id: 'postres', name: { en: 'Desserts', es: 'Postres' }, dishes: [
    { name: 'Tamal de chocolate', text: { en: 'Warm chocolate tamal with cinnamon cream.', es: 'Tamal tibio de chocolate con crema de canela.' }, price: 95, veg: true },
    { name: 'Flan de cajeta', text: { en: 'Goat milk caramel flan and toasted pecans.', es: 'Flan de cajeta y nuez tostada.' }, price: 85, veg: true },
    { name: 'Churros', text: { en: 'Five churros, sugar and cinnamon, with hot chocolate to dip.', es: 'Cinco churros con azúcar y canela, y chocolate caliente.' }, price: 90, veg: true },
  ] },
  { id: 'bebidas', name: { en: 'To drink', es: 'Bebidas' }, dishes: [
    { name: 'Agua de jamaica', text: { en: 'Hibiscus, lightly sweetened. By the glass.', es: 'Jamaica, poco dulce. Por vaso.' }, price: 45, veg: true },
    { name: 'Horchata de arroz', text: { en: 'Rice, cinnamon and vanilla.', es: 'Arroz, canela y vainilla.' }, price: 45, veg: true },
    { name: 'Café de olla', text: { en: 'Coffee brewed with piloncillo and cinnamon in a clay pot.', es: 'Café con piloncillo y canela, en olla de barro.' }, price: 50, veg: true },
    { name: 'Mezcal espadín', text: { en: 'Oaxaca, served with orange and sal de gusano.', es: 'Oaxaca, con naranja y sal de gusano.' }, price: 120, veg: true },
  ] },
];

export const t = {
  en: {
    title: 'Comal y Sal, Mexican kitchen in Querétaro',
    description: 'Tortillas made all day, mole, tacos and mezcal in the centre of Querétaro. See the menu and opening hours, and book a table.',
    nav: { menu: 'Menu', visit: 'Visit', book: 'Book a table' }, other: 'Español', otherShort: 'ES',
    hero: 'Tortillas off the comal, all day long.',
    heroText: 'We grind our masa every morning and cook it to order on a clay comal. Mole, tacos and mezcal in the centre of Querétaro.',
    seeMenu: 'See the menu',
    open: 'Open now', closed: 'Closed now', closes: 'Closes at', opens: 'Opens', today: 'today', at: 'at', closedToday: 'Closed today',
    menuTitle: 'The menu', menuText: 'Prices in Mexican pesos, tax included.',
    filters: { all: 'All', veg: 'Vegetarian', hot: 'Spicy' }, vegLabel: 'Vegetarian', hotLabel: 'Spicy', noDishes: 'No dishes match this filter.',
    storyTitle: 'Masa first.', storyText: 'Every tortilla starts as dried corn from small farms in the Bajío, cooked with lime overnight and ground on a stone mill in the morning. It takes most of a day. We think you can taste it.',
    visitTitle: 'Come and see us', days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], closedDay: 'Closed', midnight: 'midnight',
    gettingHere: 'Two blocks from Jardín Zenea. Street parking is limited, so the public car park on Calle Juárez is the easiest option.',
    access: 'Step-free entrance and an accessible restroom.',
    bookTitle: 'Book a table', bookText: 'Tables for up to 10. For larger groups, write to us in the notes.',
    demo: 'This booking form is a demo. Nothing is sent or stored, and no table is held.',
    date: 'Date', time: 'Time', guests: 'Guests', name: 'Name', email: 'Email', notes: 'Notes (optional)', notesHint: 'Allergies, a high chair, a celebration…',
    pickDate: 'Choose a date first', noTimes: 'We are closed that day. Please choose another date.',
    less: 'Fewer guests', more: 'More guests', submit: 'Request table',
    errDate: 'Choose a date from today onwards.', errClosed: 'We are closed on Mondays.', errTime: 'Choose a time.', errName: 'Tell us your name.', errEmail: 'Enter an email address like name@example.com.',
    doneTitle: 'Your request is ready', doneText: 'In a real restaurant this is where we would confirm your table by email. This is a demo, so no booking was made.',
    people: (n: number) => (n === 1 ? '1 guest' : `${n} guests`), again: 'Make another request',
    fictional: 'Comal y Sal is an invented restaurant, made as a portfolio piece. Its dishes, prices and address are fictional.', about: 'About this project',
    locale: 'en-GB',
  },
  es: {
    title: 'Comal y Sal, cocina mexicana en Querétaro',
    description: 'Tortillas hechas todo el día, mole, tacos y mezcal en el centro de Querétaro. Consulta el menú y el horario, y reserva mesa.',
    nav: { menu: 'Menú', visit: 'Visítanos', book: 'Reservar' }, other: 'English', otherShort: 'EN',
    hero: 'Tortillas recién salidas del comal, todo el día.',
    heroText: 'Molemos nuestra masa cada mañana y la cocinamos al momento en comal de barro. Mole, tacos y mezcal en el centro de Querétaro.',
    seeMenu: 'Ver el menú',
    open: 'Abierto ahora', closed: 'Cerrado ahora', closes: 'Cierra a las', opens: 'Abre', today: 'hoy', at: 'a las', closedToday: 'Hoy cerrado',
    menuTitle: 'El menú', menuText: 'Precios en pesos mexicanos, IVA incluido.',
    filters: { all: 'Todo', veg: 'Vegetariano', hot: 'Picante' }, vegLabel: 'Vegetariano', hotLabel: 'Picante', noDishes: 'Ningún platillo coincide con este filtro.',
    storyTitle: 'Primero, la masa.', storyText: 'Cada tortilla empieza como maíz seco de pequeños productores del Bajío, nixtamalizado durante la noche y molido en molino de piedra por la mañana. Lleva casi un día entero. Creemos que se nota.',
    visitTitle: 'Ven a vernos', days: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], closedDay: 'Cerrado', midnight: 'medianoche',
    gettingHere: 'A dos cuadras del Jardín Zenea. Hay poco lugar en la calle, así que lo más fácil es el estacionamiento público de la calle Juárez.',
    access: 'Entrada sin escalones y baño accesible.',
    bookTitle: 'Reserva una mesa', bookText: 'Mesas de hasta 10 personas. Para grupos más grandes, escríbenos en las notas.',
    demo: 'Este formulario de reserva es una demostración. No se envía ni se guarda nada, y no se aparta ninguna mesa.',
    date: 'Fecha', time: 'Hora', guests: 'Personas', name: 'Nombre', email: 'Correo', notes: 'Notas (opcional)', notesHint: 'Alergias, una silla para bebé, un festejo…',
    pickDate: 'Primero elige una fecha', noTimes: 'Ese día cerramos. Elige otra fecha, por favor.',
    less: 'Menos personas', more: 'Más personas', submit: 'Solicitar mesa',
    errDate: 'Elige una fecha a partir de hoy.', errClosed: 'Los lunes cerramos.', errTime: 'Elige una hora.', errName: 'Dinos tu nombre.', errEmail: 'Escribe un correo como nombre@ejemplo.com.',
    doneTitle: 'Tu solicitud está lista', doneText: 'En un restaurante real, aquí confirmaríamos tu mesa por correo. Esto es una demostración, así que no se hizo ninguna reserva.',
    people: (n: number) => (n === 1 ? '1 persona' : `${n} personas`), again: 'Hacer otra solicitud',
    fictional: 'Comal y Sal es un restaurante inventado, hecho como pieza de portafolio. Sus platillos, precios y dirección son ficticios.', about: 'Sobre este proyecto',
    locale: 'es-MX',
  },
};
